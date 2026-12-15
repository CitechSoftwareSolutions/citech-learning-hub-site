// Bundle offers: courses sold together for less, set up in the LMS (Admin → Bundle Offers).
// The backend prices them; this site only shows the running ones and sends the form.

import { lmsFetch, lmsOrigin } from "@/lib/lms";
import { toCourseId } from "@/data/courses";

export type PlanType = "TWO_INSTALLMENTS" | "MONTHLY";

export interface BundleOption {
  feeKey: string;
  label: string;
  /** The courses' combined fee, bought separately */
  listTotal: number | null;
  /** The bundle price paid in full, while that discount runs */
  fullTotal: number | null;
  /** The bundle price paid in installments, while that discount runs */
  installmentTotal: number | null;
}

export interface BundleSchedule {
  label: string;
  details: string | null;
  startDate: string | null;
}

export interface BundleCourse {
  courseId: number;
  id: string;
  courseName: string;
  durationWeeks: number;
  coverImageUrl: string | null;
  /** Courses sharing a choice group are alternatives: the student picks one */
  choiceGroup: string | null;
  /** The course's own fee for each study option (feeKey) */
  prices: Record<string, number | null>;
  /** Schedules its open batches offer */
  schedules: BundleSchedule[];
}

export interface Bundle {
  bundleId: number;
  title: string;
  description: string | null;
  currencyCode: string;
  courses: BundleCourse[];
  /** "Choose one" groups, e.g. Programming: C or Python */
  choices: { label: string; courseIds: number[] }[];
  /** Totals for the default choice (the first course of each group) */
  options: BundleOption[];
  full: { discountType: "AMOUNT" | "PERCENT"; discountValue: number; endsAt: string } | null;
  installment: { discountType: "AMOUNT" | "PERCENT"; discountValue: number; endsAt: string; plans: PlanType[] } | null;
}

interface BackendBundle extends Omit<Bundle, "courses" | "choices"> {
  courses: {
    courseId: number;
    courseName: string;
    durationWeeks: number;
    coverImageKey: string | null;
    choiceGroup?: string | null;
    prices?: Record<string, number | null>;
    schedules?: BundleSchedule[];
  }[];
  choices?: { label: string; courseIds: number[] }[];
}

function isBackendBundle(value: unknown): value is BackendBundle {
  const b = value as BackendBundle;
  return (
    !!b &&
    typeof b.bundleId === "number" &&
    typeof b.title === "string" &&
    Array.isArray(b.courses) &&
    b.courses.length >= 2 &&
    Array.isArray(b.options)
  );
}

function toBundle(b: BackendBundle, origin: string): Bundle {
  return {
    ...b,
    choices: Array.isArray(b.choices) ? b.choices : [],
    courses: b.courses.map((c) => ({
      choiceGroup: c.choiceGroup ?? null,
      prices: c.prices ?? {},
      schedules: Array.isArray(c.schedules) ? c.schedules : [],
      courseId: c.courseId,
      id: toCourseId(c.courseId),
      courseName: c.courseName,
      durationWeeks: c.durationWeeks,
      coverImageUrl: c.coverImageKey
        ? `${origin}/api/public/courses/${c.courseId}/cover?v=${encodeURIComponent(c.coverImageKey)}`
        : null,
    })),
  };
}

/** Running bundle offers; an empty list when the LMS cannot be reached */
export async function listBundles(): Promise<Bundle[]> {
  const result = await lmsFetch<unknown>("/public/bundles");
  const origin = lmsOrigin();
  if (result.status !== "ok" || !Array.isArray(result.data) || !origin) return [];
  return result.data.filter(isBackendBundle).map((b) => toBundle(b, origin));
}

export type BundleLookup = { status: "found"; bundle: Bundle } | { status: "not_found" } | { status: "unavailable" };

export async function getBundle(id: string): Promise<BundleLookup> {
  if (!/^\d+$/.test(id)) return { status: "not_found" };
  const result = await lmsFetch<unknown>(`/public/bundles/${id}`);
  if (result.status === "unavailable") return { status: "unavailable" };
  if (result.status === "error") return result.httpStatus === 404 || result.httpStatus === 400 ? { status: "not_found" } : { status: "unavailable" };
  const origin = lmsOrigin();
  if (!origin || !isBackendBundle(result.data)) return { status: "unavailable" };
  return { status: "found", bundle: toBundle(result.data, origin) };
}

/** The cheapest study option with its best running price, for cards */
export function bestPrice(bundle: Bundle): { listTotal: number; price: number } | null {
  let best: { listTotal: number; price: number } | null = null;
  for (const o of bundle.options) {
    const prices = [o.fullTotal, o.installmentTotal].filter((p): p is number => typeof p === "number");
    if (prices.length === 0 || o.listTotal === null) continue;
    const price = Math.min(...prices);
    if (!best || price < best.price) best = { listTotal: o.listTotal, price };
  }
  return best;
}

/** Every course outside a choice group, plus the picked course of each group */
export function pickedCourses(bundle: Bundle, picks: Record<string, number>): BundleCourse[] {
  const chosen = new Set(bundle.choices.map((g) => picks[g.label] ?? g.courseIds[0]));
  return bundle.courses.filter((c) => !c.choiceGroup || chosen.has(c.courseId));
}

/** What the picked courses cost with a bundle discount, rounded like the server */
export function bundleTotal(
  courses: BundleCourse[],
  feeKey: string,
  discount: { discountType: "AMOUNT" | "PERCENT"; discountValue: number } | null
): { listTotal: number; total: number } | null {
  const prices = courses.map((c) => c.prices[feeKey]);
  if (prices.some((p) => typeof p !== "number" || !(p > 0))) return null;
  const listTotal = Math.round((prices as number[]).reduce((sum, p) => sum + p, 0) * 100) / 100;
  if (!discount) return { listTotal, total: listTotal };
  const raw = discount.discountType === "PERCENT" ? (listTotal * discount.discountValue) / 100 : discount.discountValue;
  const off = Math.round(Math.min(Math.max(raw, 0), listTotal) * 100) / 100;
  return { listTotal, total: Math.round((listTotal - off) * 100) / 100 };
}

/** The schedules every picked course offers, with each course's times */
export function sharedSchedules(courses: BundleCourse[]) {
  const key = (s: string) => s.trim().toLowerCase();
  if (courses.length === 0 || courses.some((c) => c.schedules.length === 0)) return [];
  return courses[0].schedules
    .filter((s) => courses.every((c) => c.schedules.some((o) => key(o.label) === key(s.label))))
    .map((s) => ({
      label: s.label,
      courses: courses.map((c) => ({ courseName: c.courseName, ...c.schedules.find((o) => key(o.label) === key(s.label))! })),
    }));
}

export const formatMoney = (amount: number, currency: string) =>
  `${currency} ${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
