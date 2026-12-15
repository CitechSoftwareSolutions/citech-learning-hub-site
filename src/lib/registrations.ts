// Course registrations and payments live in the LMS backend
// (/public/course-registrations). This maps them to the shape this site's
// registration pages already use, so the pages do not depend on backend names.

import { toCourseId } from "@/data/courses";
import { lmsFetch } from "@/lib/lms";

/** A registration as returned by the LMS backend */
export interface BackendRegistration {
  reference: string;
  status: "PENDING" | "PAID" | "FAILED";
  courseId: number;
  courseName: string | null;
  courseLabel: string;
  feeKey: string;
  optionLabel: string;
  /** The schedule chosen, e.g. "Weekends" */
  scheduleLabel?: string | null;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string | null;
  amount: number;
  currencyCode: string;
  paidAt: string | null;
  createdAt: string;
  slip: { status: "PENDING" | "APPROVED" | "REJECTED"; uploadedAt: string; reviewNote: string | null } | null;
  paymentType?: "FULL_PAYMENT" | "TWO_INSTALLMENTS" | "MONTHLY";
  paymentPlanName?: string;
  /** Due now: the whole fee, or the first installment */
  amountDueNow?: number;
  installments?: { installmentNo: number; amount: number; dueAfterDays: number }[];
  newAccount: boolean;
  lmsLoginUrl: string;
  /** Set when the registration is a bundle of courses paid with one slip */
  bundle?: RegistrationBundle;
}

export interface RegistrationBundle {
  bundleId: number;
  title: string;
  listTotal: number;
  discount: number;
  courses: { courseId: number; courseName: string; listPrice: number; amount: number; amountDueNow: number }[];
}

/** A registration as this site's pages read it */
export interface Registration {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  course: string;
  courseId: string;
  feeKey: string;
  scheduleLabel: string | null;
  amount: number;
  currencyCode: string;
  status: "pending" | "paid" | "failed";
  paidAt: string | null;
  slip: BackendRegistration["slip"];
  paymentType: NonNullable<BackendRegistration["paymentType"]>;
  paymentPlanName: string;
  amountDueNow: number;
  installments: NonNullable<BackendRegistration["installments"]>;
  lmsLoginUrl: string;
  bundle: RegistrationBundle | null;
}

export function toRegistration(r: BackendRegistration): Registration {
  return {
    id: r.reference,
    firstName: r.firstName,
    lastName: r.lastName ?? "",
    email: r.email,
    phone: r.phone ?? "",
    course: r.courseLabel,
    courseId: toCourseId(r.courseId),
    feeKey: r.feeKey,
    scheduleLabel: r.scheduleLabel ?? null,
    amount: r.amount,
    currencyCode: r.currencyCode,
    status: r.status.toLowerCase() as Registration["status"],
    paidAt: r.paidAt,
    slip: r.slip ?? null,
    paymentType: r.paymentType ?? "FULL_PAYMENT",
    paymentPlanName: r.paymentPlanName ?? "Full Payment",
    amountDueNow: r.amountDueNow ?? r.amount,
    installments: r.installments ?? [{ installmentNo: 1, amount: r.amount, dueAfterDays: 0 }],
    lmsLoginUrl: r.lmsLoginUrl,
    bundle: r.bundle ?? null,
  };
}

/** Matches the reference format the backend issues, so junk never reaches it */
export function isReference(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

/** The JSON error a route sends when the backend refused or could not be reached */
export function errorFrom(result: Awaited<ReturnType<typeof lmsFetch>>): { error: string; status: number } {
  if (result.status === "error") return { error: result.message, status: result.httpStatus };
  return { error: "Registration is temporarily unavailable. Please try again shortly.", status: 503 };
}
