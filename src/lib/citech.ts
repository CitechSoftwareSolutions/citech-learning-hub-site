// The LMS public course catalogue (GET /public/courses on the LMS backend),
// read through src/lib/lms.ts (LMS_BACKEND_URL). Every field is validated here,
// so nothing from the remote is trusted as-is.
//
// Environment:
//   LMS_BACKEND_URL  the LMS backend API (see src/lib/lms.ts)

import { courseContent, toCourseId, parseCourseId, type Course, type CourseFee, type CourseOffer } from "@/data/courses";
import { toCourseCategory } from "@/data/courseCategories";
import { lmsFetch, lmsOrigin } from "@/lib/lms";


const FORMAT_LABELS: Record<string, string> = { ONLINE: "Online", PHYSICAL: "Physical" };
const MODE_LABELS: Record<string, string> = { GROUP: "Group", INDIVIDUAL: "Individual" };

const FALLBACK_GRADIENTS = [
    "bg-gradient-to-br from-blue-100 to-indigo-200",
    "bg-gradient-to-br from-green-100 to-sky-200",
    "bg-gradient-to-br from-yellow-100 to-orange-200",
    "bg-gradient-to-br from-purple-100 to-pink-200",
    "bg-gradient-to-br from-red-100 to-orange-200",
    "bg-gradient-to-br from-sky-100 to-sky-200",
];

export type CourseLookup =
    | { status: "found"; course: Course }
    | { status: "not_found" }
    | { status: "unavailable" };

/** Shape of one course in the CITech public catalogue response */
interface PublicCourse {
    courseId: number;
    courseName: string;
    synopsis: string;
    level: string | null;
    /** Absent on catalogues from before categories existed */
    category?: string | null;
    instructor: string | null;
    deliveryModes: string[];
    whoCanApply: string[];
    durationWeeks: number;
    isFree: boolean;
    /** Absent on catalogues from before featured courses existed */
    isFeatured?: boolean;
    currencyCode: string | null;
    coverImageKey: string | null;
    /** Where a free course is joined in the LMS; absent on older catalogues */
    joinUrl?: string | null;
    modules: { moduleName: string; moduleOrder: number }[];
    /** The running limited-time offer; absent on older catalogues */
    offer?: {
        label: string | null;
        startsAt: string;
        endsAt: string;
        offerType?: "EARLY_BIRD" | "SEAT_LIMITED";
        seatsLeft?: number | null;
        fullPaymentOnly?: boolean;
    } | null;
    /** FULL_PAYMENT, TWO_INSTALLMENTS, MONTHLY; absent on older catalogues */
    paymentTypes?: string[];
    /** Schedules a Group student can choose (e.g. Weekends); absent on older catalogues */
    schedules?: { label: string; details: string | null; startDate: string | null }[];
    /**
     * price         - what a student registering now pays (the offer price while one runs)
     * originalPrice - the usual price; offerPrice - set only while an offer lowers this option
     * (both absent on older catalogues)
     */
    deliveryOptions: { format: string; mode: string; price: number; originalPrice?: number; offerPrice?: number | null }[];
}


function isString(value: unknown): value is string {
    return typeof value === "string";
}

function isStringList(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(isString);
}

function isPositiveInteger(value: unknown): value is number {
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isIsoDate(value: unknown): value is string {
    return isString(value) && !Number.isNaN(Date.parse(value));
}

/** Only http(s) links are ever rendered as a link */
function isHttpsUrl(value: unknown): value is string {
    if (!isString(value)) return false;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || (url.protocol === "http:" && url.hostname === "localhost");
    } catch {
        return false;
    }
}

function isOptionalNumber(value: unknown): boolean {
    return value === undefined || value === null || (typeof value === "number" && Number.isFinite(value));
}

function isOffer(value: unknown): boolean {
    if (value === undefined || value === null) return true;
    if (typeof value !== "object") return false;
    const o = value as Record<string, unknown>;
    return (o.label === null || isString(o.label)) && isIsoDate(o.startsAt) && isIsoDate(o.endsAt);
}

function isPublicCourse(value: unknown): value is PublicCourse {
    if (!value || typeof value !== "object") return false;
    const c = value as Record<string, unknown>;
    return (
        isPositiveInteger(c.courseId) &&
        isString(c.courseName) && c.courseName.trim().length > 0 &&
        isString(c.synopsis) &&
        (c.level === null || isString(c.level)) &&
        (c.instructor === null || isString(c.instructor)) &&
        isStringList(c.deliveryModes) &&
        isStringList(c.whoCanApply) &&
        isPositiveInteger(c.durationWeeks) &&
        typeof c.isFree === "boolean" &&
        (c.isFeatured === undefined || typeof c.isFeatured === "boolean") &&
        (c.currencyCode === null || isString(c.currencyCode)) &&
        (c.coverImageKey === null || isString(c.coverImageKey)) &&
        (c.joinUrl === undefined || c.joinUrl === null || isHttpsUrl(c.joinUrl)) &&
        Array.isArray(c.modules) &&
        c.modules.every((m) => m && isString(m.moduleName)) &&
        isOffer(c.offer) &&
        Array.isArray(c.deliveryOptions) &&
        c.deliveryOptions.every(
            (o) =>
                o &&
                isString(o.format) &&
                isString(o.mode) &&
                typeof o.price === "number" &&
                isOptionalNumber(o.originalPrice) &&
                isOptionalNumber(o.offerPrice)
        )
    );
}

/** The offer, only while it is actually running (guards against a clock skew or a stale response) */
function runningOffer(course: PublicCourse, now: number = Date.now()): CourseOffer | null {
    if (!course.offer || course.isFree) return null;
    const ends = Date.parse(course.offer.endsAt);
    if (!(ends > now)) return null;
    const label = course.offer.label?.trim() || null;
    return {
        label,
        endsAt: new Date(ends).toISOString(),
        offerType: course.offer.offerType === "SEAT_LIMITED" ? "SEAT_LIMITED" : "EARLY_BIRD",
        seatsLeft: typeof course.offer.seatsLeft === "number" ? course.offer.seatsLeft : null,
        fullPaymentOnly: course.offer.fullPaymentOnly !== false,
    };
}

function formatMoney(amount: number, currencyCode: string | null): string {
    const value = amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return currencyCode ? `${currencyCode} ${value}` : value;
}

/**
 * The fee of each option. `amount` is always the catalogue's `price` (what to charge now);
 * the usual price is kept alongside only while a running offer really lowers it.
 */
function toFees(course: PublicCourse, currencyCode: string | null, offerRunning: boolean): CourseFee[] {
    if (course.isFree) return [];
    return course.deliveryOptions
        .filter((o) => FORMAT_LABELS[o.format] && MODE_LABELS[o.mode] && Number.isFinite(o.price) && o.price > 0)
        .map((o) => {
            const fee: CourseFee = {
                key: `${o.format}_${o.mode}`,
                label: `${FORMAT_LABELS[o.format]} · ${MODE_LABELS[o.mode]}`,
                amount: o.price,
                display: formatMoney(o.price, currencyCode),
            };
            const original = o.originalPrice;
            if (offerRunning && typeof o.offerPrice === "number" && typeof original === "number" && original > o.price) {
                fee.originalAmount = original;
                fee.originalDisplay = formatMoney(original, currencyCode);
            }
            return fee;
        });
}

function toCourse(course: PublicCourse, backendOrigin: string): Course {
    const currencyCode = course.currencyCode?.trim().toUpperCase() || null;
    const offer = runningOffer(course);
    const fees = toFees(course, currencyCode, offer !== null);
    const content = courseContent.find((c) => c.citechCourseId === course.courseId);
    const formats = [...new Set(fees.map((f) => f.key.split("_")[0]))].map((f) => FORMAT_LABELS[f]);

    return {
        id: toCourseId(course.courseId),
        citechCourseId: course.courseId,
        title: course.courseName.trim(),
        description: course.synopsis,
        duration: `${course.durationWeeks} ${course.durationWeeks === 1 ? "week" : "weeks"}`,
        level: course.level || (course.isFree ? "Free Course" : "Course"),
        category: toCourseCategory(course.category),
        instructor: course.instructor,
        isFree: course.isFree,
        isFeatured: course.isFeatured === true,
        // Shown only when it actually lowers at least one fee
        offer: offer && fees.some((f) => f.originalAmount !== undefined) ? offer : null,
        currencyCode,
        fees,
        canRegister: !course.isFree && fees.length > 0,
        durationWeeks: course.durationWeeks,
        paymentTypes: course.isFree ? [] : Array.isArray(course.paymentTypes) && course.paymentTypes.length ? course.paymentTypes : ["FULL_PAYMENT"],
        schedules: Array.isArray(course.schedules)
            ? course.schedules.filter((s) => s && typeof s.label === "string").map((s) => ({ label: s.label, details: s.details ?? null, startDate: s.startDate ?? null }))
            : [],
        curriculum: [...course.modules].sort((a, b) => a.moduleOrder - b.moduleOrder).map((m) => m.moduleName),
        targetAudience: course.whoCanApply,
        mode: course.deliveryModes.length > 0 ? course.deliveryModes : formats,
        coverImageUrl: course.coverImageKey
            ? `${backendOrigin}/api/public/courses/${course.courseId}/cover?v=${encodeURIComponent(course.coverImageKey)}`
            : null,
        imageUrl: FALLBACK_GRADIENTS[course.courseId % FALLBACK_GRADIENTS.length],
        lmsUrl: course.isFree ? course.joinUrl ?? null : null,
        brochures: content?.brochures ?? [],
        freeVideos: content?.freeVideos ?? [],
        fullVideos: content?.fullVideos ?? [],
        requiresAccount: content?.requiresAccount ?? false,
    };
}

/**
 * Every active course, newest first, or null when the catalogue cannot be
 * reached. Always a live read, so a course added in the LMS shows up on the
 * next page load. Malformed entries are skipped rather than failing the page.
 */
export async function listCourses(): Promise<Course[] | null> {
    const result = await lmsFetch<unknown>("/public/courses");
    const origin = lmsOrigin();
    if (result.status !== "ok" || !Array.isArray(result.data) || !origin) {
        if (result.status === "error") console.error(`[citech] /public/courses answered ${result.httpStatus}`);
        return null;
    }

    const valid = result.data.filter(isPublicCourse);
    if (valid.length < result.data.length) {
        console.error(`[citech] skipped ${result.data.length - valid.length} malformed course(s)`);
    }
    return valid.map((c) => toCourse(c, origin));
}

/** One active course by its "citech-<id>" course id */
export async function getCourse(courseId: string): Promise<CourseLookup> {
    const citechCourseId = parseCourseId(courseId);
    if (citechCourseId === null) return { status: "not_found" };

    const result = await lmsFetch<unknown>(`/public/courses/${citechCourseId}`);
    if (result.status === "unavailable") return { status: "unavailable" };
    if (result.status === "error") {
        if (result.httpStatus === 404 || result.httpStatus === 400) return { status: "not_found" };
        return { status: "unavailable" };
    }
    const origin = lmsOrigin();
    if (!origin || !isPublicCourse(result.data) || result.data.courseId !== citechCourseId) {
        console.error(`[citech] course ${citechCourseId} returned an unexpected body`);
        return { status: "unavailable" };
    }
    return { status: "found", course: toCourse(result.data, origin) };
}
