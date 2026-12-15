"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { OfferCountdown } from "@/components/OfferCountdown";
import { bundleTotal, formatMoney, pickedCourses, sharedSchedules, type Bundle, type PlanType } from "@/lib/bundles";

type PaymentType = "FULL_PAYMENT" | PlanType;

const PLAN_LABELS: Record<PaymentType, string> = {
  FULL_PAYMENT: "Pay in full",
  TWO_INSTALLMENTS: "2 installments",
  MONTHLY: "Monthly installments",
};

const input =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-brand-600 focus:bg-white focus:outline-none";

/** Choose the courses, study option, schedule and how to pay, enter your details, then pay by bank transfer */
export function BundleRegisterForm({ bundle }: { bundle: Bundle }) {
  const router = useRouter();

  // "Choose one" groups: the first course of each is picked until the student changes it
  const [picks, setPicks] = useState<Record<string, number>>(() =>
    Object.fromEntries(bundle.choices.map((g) => [g.label, g.courseIds[0]]))
  );
  const courses = useMemo(() => pickedCourses(bundle, picks), [bundle, picks]);

  // Prices of the picked courses for each study option
  const options = useMemo(
    () =>
      bundle.options
        .map((o) => {
          const base = bundleTotal(courses, o.feeKey, null);
          const full = bundle.full && o.fullTotal !== null ? bundleTotal(courses, o.feeKey, bundle.full) : null;
          const inst = bundle.installment && o.installmentTotal !== null ? bundleTotal(courses, o.feeKey, bundle.installment) : null;
          return {
            ...o,
            listTotal: base?.listTotal ?? o.listTotal,
            fullTotal: full ? full.total : null,
            installmentTotal: inst ? inst.total : null,
          };
        })
        .filter((o) => o.fullTotal !== null || o.installmentTotal !== null),
    [bundle, courses]
  );
  const [feeKey, setFeeKey] = useState(bundle.options[0]?.feeKey ?? "");
  const option = options.find((o) => o.feeKey === feeKey) ?? options[0];

  // Group places: one schedule for every course
  const schedules = useMemo(() => (option?.feeKey.endsWith("_GROUP") ? sharedSchedules(courses) : []), [option, courses]);
  const [scheduleLabel, setScheduleLabel] = useState("");
  const chosenSchedule =
    schedules.find((sc) => sc.label === scheduleLabel)?.label ?? (schedules.length === 1 ? schedules[0].label : "");

  const paymentTypes = useMemo<PaymentType[]>(() => {
    const list: PaymentType[] = [];
    if (option?.fullTotal !== null && bundle.full) list.push("FULL_PAYMENT");
    if (option?.installmentTotal !== null && bundle.installment) list.push(...bundle.installment.plans);
    return list;
  }, [option, bundle]);
  const [paymentType, setPaymentType] = useState<PaymentType>(paymentTypes[0] ?? "FULL_PAYMENT");
  const chosenType = paymentTypes.includes(paymentType) ? paymentType : paymentTypes[0];

  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", country: "Sri Lanka", address: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  if (!option || !chosenType) {
    return (
      <GlassCard className="p-6" variant="panel">
        <p className="text-sm text-ink-700">This bundle cannot be booked online right now. Please contact us.</p>
      </GlassCard>
    );
  }

  const price = chosenType === "FULL_PAYMENT" ? option.fullTotal! : option.installmentTotal!;
  const endsAt = chosenType === "FULL_PAYMENT" ? bundle.full?.endsAt : bundle.installment?.endsAt;
  const saving_ = (option.listTotal ?? price) - price;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (schedules.length > 1 && !chosenSchedule) {
      setError("Please choose a schedule.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/bundle-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bundleId: bundle.bundleId,
          feeKey: option.feeKey,
          paymentType: chosenType,
          choices: Object.values(picks),
          scheduleLabel: chosenSchedule || undefined,
          ...form,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.registration?.id) throw new Error(data?.error || "Could not save your registration. Please try again.");
      router.push(`/register/summary?id=${data.registration.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your registration.");
      setSaving(false);
    }
  };

  return (
    <GlassCard className="h-fit p-6 shadow-lg border border-slate-200/80 rounded-2xl bg-white/95" variant="panel">
      <form onSubmit={submit} className="space-y-4">
        <div className="rounded-xl bg-brand-50 p-4">
          <p className="text-xs text-ink-500 line-through">
            {option.listTotal !== null ? formatMoney(option.listTotal, bundle.currencyCode) : ""}
          </p>
          <p className="text-2xl font-extrabold text-brand-700">{formatMoney(price, bundle.currencyCode)}</p>
          {saving_ > 0 && (
            <p className="text-sm font-semibold text-emerald-700">You save {formatMoney(saving_, bundle.currencyCode)}</p>
          )}
          {endsAt && <OfferCountdown endsAt={endsAt} className="mt-2" />}
        </div>

        {bundle.choices.map((g) => (
          <fieldset key={g.label}>
            <legend className="text-xs font-semibold text-ink-700">Choose your {g.label} course</legend>
            <div className="mt-1 grid gap-2">
              {g.courseIds.map((id) => {
                const c = bundle.courses.find((x) => x.courseId === id);
                if (!c) return null;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                      picks[g.label] === id ? "border-brand-600 bg-brand-50" : "border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`choice-${g.label}`}
                      checked={picks[g.label] === id}
                      onChange={() => setPicks((p) => ({ ...p, [g.label]: id }))}
                    />
                    {c.courseName}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}

        {options.length > 1 && (
          <label className="block text-xs font-semibold text-ink-700">
            Study option (for every course)
            <select className={`${input} mt-1`} value={option.feeKey} onChange={(e) => setFeeKey(e.target.value)}>
              {options.map((o) => (
                <option key={o.feeKey} value={o.feeKey}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
        {options.length === 1 && <p className="text-xs text-ink-600">Study option: <span className="font-semibold">{option.label}</span></p>}

        {schedules.length > 0 && (
          <fieldset>
            <legend className="text-xs font-semibold text-ink-700">
              {schedules.length > 1 ? "Choose your schedule" : "Schedule"}
            </legend>
            <div className="mt-1 grid gap-2">
              {schedules.map((sc) => (
                <label
                  key={sc.label}
                  className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-sm ${
                    chosenSchedule === sc.label ? "border-brand-600 bg-brand-50" : "border-slate-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="schedule"
                    className="mt-1"
                    checked={chosenSchedule === sc.label}
                    onChange={() => setScheduleLabel(sc.label)}
                  />
                  <span>
                    <span className="block font-semibold">{sc.label}</span>
                    {sc.courses
                      .filter((c) => c.details)
                      .map((c) => (
                        <span key={c.courseName} className="block text-xs text-ink-500">
                          {c.courseName}: {c.details}
                        </span>
                      ))}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {paymentTypes.length > 1 && (
          <fieldset>
            <legend className="text-xs font-semibold text-ink-700">How will you pay?</legend>
            <div className="mt-1 grid gap-2">
              {paymentTypes.map((t) => {
                const p = t === "FULL_PAYMENT" ? option.fullTotal : option.installmentTotal;
                return (
                  <label
                    key={t}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-sm ${
                      chosenType === t ? "border-brand-600 bg-brand-50" : "border-slate-200"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input type="radio" name="paymentType" checked={chosenType === t} onChange={() => setPaymentType(t)} />
                      {PLAN_LABELS[t]}
                    </span>
                    {p !== null && <span className="font-semibold">{formatMoney(p, bundle.currencyCode)}</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-ink-700">
            First name
            <input className={`${input} mt-1`} value={form.firstName} onChange={set("firstName")} required maxLength={100} />
          </label>
          <label className="text-xs font-semibold text-ink-700">
            Last name
            <input className={`${input} mt-1`} value={form.lastName} onChange={set("lastName")} maxLength={100} />
          </label>
        </div>
        <label className="block text-xs font-semibold text-ink-700">
          Email
          <input className={`${input} mt-1`} type="email" value={form.email} onChange={set("email")} required maxLength={200} />
          <span className="mt-1 block font-normal text-ink-500">
            Already a student? Use the email of your LMS account so the courses are added to it.
          </span>
        </label>
        <label className="block text-xs font-semibold text-ink-700">
          Phone
          <input className={`${input} mt-1`} type="tel" value={form.phone} onChange={set("phone")} required maxLength={30} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-ink-700">
            Country
            <input className={`${input} mt-1`} value={form.country} onChange={set("country")} maxLength={100} />
          </label>
          <label className="text-xs font-semibold text-ink-700">
            City / address
            <input className={`${input} mt-1`} value={form.address} onChange={set("address")} maxLength={300} />
          </label>
        </div>

        {error && (
          <p className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Continue to payment"} <ArrowRight className="h-4 w-4" />
        </button>
        <p className="text-center text-[11px] text-ink-500">
          Next you&rsquo;ll see our bank details. Pay by bank transfer and upload the slip.
        </p>
      </form>
    </GlassCard>
  );
}
