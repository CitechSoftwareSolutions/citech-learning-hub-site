"use client";
import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlassCard } from "@/components/GlassCard";
import { BankSlipUpload } from "@/components/BankSlipUpload";
import type { Registration } from "@/lib/registrations";
import { CheckCircle2, ArrowRight, User, Mail, Phone, BookOpen } from "lucide-react";

function SummaryContent() {
  const params = useSearchParams();
  const id = params.get("id");
  const [reg, setReg] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    fetch(`/api/registration?id=${id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.registration) setReg(d.registration);
        else setError(d?.error || "Registration not found.");
      })
      .catch(() => setError("Could not load your registration. Please try again."))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  if (!id) return <p className="p-8 text-center text-slate-500">Missing registration id.</p>;

  const paid = reg?.status === "paid";

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {paid ? "Registration Confirmed" : "Complete Your Registration"}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          {paid
            ? "Your payment was approved and your LMS access is ready."
            : "Pay by bank transfer and upload the slip. We have also emailed you these details and a link back to this page."}
        </p>
      </div>

      <GlassCard className="p-6 sm:p-8 w-full shadow-lg border border-slate-200/80 rounded-2xl bg-white/95 backdrop-blur-md">
        {loading && (
          <div className="py-12 flex flex-col items-center justify-center gap-3">
            <div className="w-6 h-6 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Loading registration details...</p>
          </div>
        )}
        {error && <p className="text-sm text-rose-700">{error}</p>}

        {reg && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Your registration</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
                <Fact icon={<User className="w-3.5 h-3.5 text-slate-400 shrink-0" />} label="Name" value={`${reg.firstName} ${reg.lastName}`} />
                <Fact icon={<Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />} label="Email" value={reg.email} />
                <Fact icon={<Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />} label="Phone" value={reg.phone || "Not specified"} />
                <Fact
                  icon={<BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                  label={reg.bundle ? "Bundle" : "Course"}
                  value={reg.bundle ? reg.bundle.title : reg.course}
                />
                {reg.scheduleLabel && (
                  <Fact
                    icon={<BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                    label="Schedule"
                    value={reg.scheduleLabel}
                  />
                )}
              </div>
            </div>

            {reg.bundle && (
              <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-4 text-xs text-slate-700">
                <p className="font-bold text-slate-900">Courses in this bundle</p>
                <ul className="mt-2 space-y-1">
                  {reg.bundle.courses.map((c) => (
                    <li key={c.courseId} className="flex justify-between gap-3">
                      <span>{c.courseName}</span>
                      <span className="font-semibold">
                        {reg.currencyCode} {c.amount.toLocaleString("en-US")}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex justify-between border-t border-brand-100 pt-2">
                  <span>Bundle total</span>
                  <span className="font-bold text-slate-900">
                    {reg.bundle.discount > 0 && (
                      <span className="mr-2 font-normal text-slate-400 line-through">
                        {reg.currencyCode} {reg.bundle.listTotal.toLocaleString("en-US")}
                      </span>
                    )}
                    {reg.currencyCode} {reg.amount.toLocaleString("en-US")}
                  </span>
                </div>
                {reg.bundle.discount > 0 && (
                  <p className="mt-1 text-right font-semibold text-emerald-700">
                    You save {reg.currencyCode} {reg.bundle.discount.toLocaleString("en-US")}
                  </p>
                )}
              </div>
            )}

            {paid ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" />
                <p className="mt-2 text-base font-bold text-slate-900">You are enrolled</p>
                <p className="mt-1 text-sm text-slate-600">
                  Your LMS login details were emailed to {reg.email}. If you already had an account, sign in as usual: the
                  {reg.bundle ? " courses are" : " course is"} added to it.
                </p>
                <a
                  href={reg.lmsLoginUrl}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
                >
                  Go to the LMS <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            ) : (
              <>
              {reg.installments.length > 1 && (
                <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">
                    {reg.paymentPlanName} · total {reg.currencyCode || "LKR"} {reg.amount.toLocaleString("en-US")}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {reg.installments.map((i) => (
                      <li key={i.installmentNo} className="flex justify-between">
                        <span>
                          Payment {i.installmentNo}
                          {i.dueAfterDays === 0 ? " (now)" : ` (due ${i.dueAfterDays} days after you are enrolled)`}
                        </span>
                        <span className="font-semibold">
                          {reg.currencyCode || "LKR"} {i.amount.toLocaleString("en-US")}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-slate-500">
                    Later payments are made in the LMS (Payments). If one is not paid by its due date, access to the course
                    is paused until it is paid.
                  </p>
                </div>
              )}
              <BankSlipUpload
                amount={reg.amountDueNow}
                currencyCode={reg.currencyCode || "LKR"}
                reference={reg.id}
                uploadPath={`course-registrations/${reg.id}/slip`}
                slip={reg.slip}
                onUploaded={() => load()}
              />
              </>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div>
        <span className="text-slate-400 block text-[10px]">{label}:</span>
        <span className="font-semibold text-slate-900">{value}</span>
      </div>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen flex items-center justify-center py-12 px-4 bg-slate-50/60">
        <Suspense fallback={<p className="p-8 text-center text-slate-500">Loading summary...</p>}>
          <SummaryContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}