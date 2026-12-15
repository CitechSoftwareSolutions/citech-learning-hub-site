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

export interface Bundle {
  bundleId: number;
  title: string;
  description: string | null;
  currencyCode: string;
  courses: { courseId: number; id: string; courseName: string; durationWeeks: number; coverImageUrl: string | null }[];
  options: BundleOption[];
  full: { discountType: "AMOUNT" | "PERCENT"; discountValue: number; endsAt: string } | null;
  installment: { discountType: "AMOUNT" | "PERCENT"; discountValue: number; endsAt: string; plans: PlanType[] } | null;
}

interface BackendBundle extends Omit<Bundle, "courses"> {
  courses: { courseId: number; courseName: string; durationWeeks: number; coverImageKey: string | null }[];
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
    courses: b.courses.map((c) => ({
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

export const formatMoney = (amount: number, currency: string) =>
  `${currency} ${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
