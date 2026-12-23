import type { CourseCategory } from "@/data/courseCategories";

// The course catalogue (names, descriptions, prices, featured flag and limited-time offers) comes from the
// CITech LMS — see src/lib/citech.ts. This file holds only what CITech does
// not: the institute's own videos and brochures, attached to CITech courses.

export interface CourseSchedule {
    label: string;
    /** When it meets, e.g. "Saturday 9:00-12:00" */
    details: string | null;
    startDate: string | null;
}

export interface Brochure {
    label: string;
    url: string;
}

export interface FreeVideo {
    id: string;
    title: string;
    vimeoId: string;
}

/** One way to take a paid course (e.g. Online · Group) and its fee */
export interface CourseFee {
    /** Stable option key such as "ONLINE_GROUP"; the register form sends it back */
    key: string;
    label: string;
    /** What a student registering now pays: the offer price while a limited-time offer runs */
    amount: number;
    display: string;
    /** The usual price, set only while an offer lowers this option */
    originalAmount?: number;
    originalDisplay?: string;
}

/** A running limited-time offer on a course */
export interface CourseOffer {
    /** Public name such as "Early Bird", if the institute gave it one */
    label: string | null;
    /** ISO time when the offer stops; payment must be started before then */
    endsAt: string;
    /** EARLY_BIRD runs until its end date; SEAT_LIMITED also stops when its seats are taken */
    offerType: "EARLY_BIRD" | "SEAT_LIMITED";
    seatsLeft: number | null;
    /** The offer price is for paying the full fee at once; installment plans pay the usual price */
    fullPaymentOnly: boolean;
}

export interface Course {
    /** "citech-<CITech course id>" — used in URLs, registrations and video views */
    id: string;
    citechCourseId: number;
    title: string;
    description: string;
    duration: string;
    level: string;
    /** Who the course is for; null when the LMS has not set one */
    category: CourseCategory | null;
    instructor: string | null;
    /** Free CITech courses are shown as offers and joined on the LMS */
    isFree: boolean;
    /** Highlighted by the institute at the top of the course list */
    isFeatured: boolean;
    /** The running limited-time offer, or null */
    offer: CourseOffer | null;
    currencyCode: string | null;
    fees: CourseFee[];
    /** Paid and priced: open for registration (paid by bank transfer) */
    canRegister: boolean;
    durationWeeks: number;
    /** How the fee can be paid: FULL_PAYMENT always, TWO_INSTALLMENTS and MONTHLY when offered */
    paymentTypes: string[];
    /** Schedules a Group student chooses between (e.g. Weekends, Weekday evenings); empty = no choice */
    schedules: CourseSchedule[];
    curriculum: string[];
    targetAudience: string[];
    mode: string[];
    coverImageUrl: string | null;
    /** Gradient classes used when the course has no cover image */
    imageUrl: string;
    /** The public LMS page where a free course is joined */
    lmsUrl: string | null;
    brochures: Brochure[];
    freeVideos: FreeVideo[];
    fullVideos: FreeVideo[];        // full paid content, unlocked only for enrolled students
    requiresAccount: boolean;       // forces signup before registration
}

export interface CourseContent {
    /** The course's id before the catalogue moved to CITech; older registrations and video views still use it */
    legacyId: string;
    /** The CITech course this content belongs to. Set it once the course exists in CITech. */
    citechCourseId?: number;
    title: string;
    brochures?: Brochure[];
    freeVideos?: FreeVideo[];
    fullVideos?: FreeVideo[];
    requiresAccount?: boolean;
}

const COURSE_ID_PATTERN = /^citech-([1-9]\d{0,9})$/;

export function toCourseId(citechCourseId: number): string {
    return `citech-${citechCourseId}`;
}

/** The CITech course id inside a "citech-<id>" course id, or null for anything else */
export function parseCourseId(courseId: string): number | null {
    const match = COURSE_ID_PATTERN.exec(courseId);
    if (!match) return null;
    const id = Number(match[1]);
    return Number.isSafeInteger(id) ? id : null;
}

/** The institute's content for a course id in either form ("citech-<id>" or a legacy id) */
export function findCourseContent(courseId: string): CourseContent | undefined {
    const citechCourseId = parseCourseId(courseId);
    if (citechCourseId !== null) {
        return courseContent.find((c) => c.citechCourseId === citechCourseId);
    }
    return courseContent.find((c) => c.legacyId === courseId);
}

/** Every registration course id that grants access to this content */
export function accessCourseIds(courseId: string): string[] {
    const content = findCourseContent(courseId);
    const ids = new Set([courseId]);
    if (content) {
        ids.add(content.legacyId);
        if (content.citechCourseId !== undefined) ids.add(toCourseId(content.citechCourseId));
    }
    return [...ids];
}

// Videos and brochures for courses in the LMS. Add an entry per course, e.g.:
//   {
//       legacyId: "intro-course",
//       citechCourseId: 1,
//       title: "Introductory Course",
//       brochures: [{ label: "Course Brochure", url: "/brochures/intro.pdf" }],
//       freeVideos: [{ id: "intro-preview-1", title: "WELCOME", vimeoId: "<vimeo id>" }],
//   },
export const courseContent: CourseContent[] = [];
