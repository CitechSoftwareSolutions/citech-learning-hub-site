"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Course } from "@/data/courses";
import { OfferCountdown } from "@/components/OfferCountdown";
import { UIDatePicker } from "@/components/common/UIDatePicker";
import { UISelect } from "@/components/common/UISelect";
import { ALL_COUNTRIES } from "@/data/countries";
import {
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Clock,
  Users,
  Check,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const baseInput =
  "w-full bg-slate-50 border rounded-xl text-xs py-2.5 pl-9 text-slate-800 font-medium focus:outline-none focus:bg-white transition";

function fieldCls(hasError: boolean, pr = "pr-3") {
  return `${baseInput} ${pr} ${
    hasError ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-brand-600"
  }`;
}

const FIELD_ORDER = [
  "course",
  "mode",
  "schedule",
  "firstName",
  "lastName",
  "email",
  "phone",
  "dob",
  "country",
  "amount",
];

const STEPS = [
  { step: 1, label: "Course Details" },
  { step: 2, label: "Candidate Information" },
  { step: 3, label: "Tuition & Payment" },
];

const STEP_FIELDS: { [step: number]: string[] } = {
  1: ["course", "mode", "schedule"],
  2: ["firstName", "lastName", "email", "phone", "dob", "country"],
  3: ["amount"],
};

function stepOfField(key: string) {
  return Number(Object.keys(STEP_FIELDS).find((s) => STEP_FIELDS[Number(s)].includes(key))) || 1;
}

interface ModeOption {
  key: string;
  mode: string;
  fee: string;
  amount: number;
}

interface Props {
  /** The course being registered for, resolved on the server from the CITech catalogue */
  courseItem: Course | null;
}

export function RegisterForm({ courseItem }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const idParam = courseItem?.id ?? "";
  const regIdParam = params.get("regId") || "";
  const stepParam = params.get("step") || "";

  // With more than one priced option, the student picks a mode of delivery
  const modeOptions: ModeOption[] =
    courseItem && courseItem.fees.length > 1
      ? courseItem.fees.map((f) => ({ key: f.key, mode: f.label, fee: f.display, amount: f.amount }))
      : [];
  const firstFee = courseItem?.fees[0];

  // Course & Mode Selection
  const [course, setCourse] = useState(courseItem?.title ?? "");
  const [amount, setAmount] = useState<number>(firstFee?.amount ?? 0);
  const [amountLabel, setAmountLabel] = useState<string>(firstFee?.display ?? "");

  const [selectedMode, setSelectedMode] = useState<string>(modeOptions[0]?.mode ?? "");
  const selectedFeeKey = modeOptions.find((o) => o.mode === selectedMode)?.key ?? firstFee?.key;

  // Personal Information
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [country, setCountry] = useState("United Kingdom");
  const [address, setAddress] = useState("");

  // Status & Feedback
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [successId, setSuccessId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [savedRegistrationId, setSavedRegistrationId] = useState<string | null>(regIdParam || null);
  const [savingStep2, setSavingStep2] = useState(false);

  // Latest date of birth: today (students of any age can register)
  const maxDobDate = useMemo(() => new Date().toISOString().split("T")[0], []);

  // Pre-load registration if regId is in URL (e.g. returning to pay later)
  useEffect(() => {
    if (!regIdParam) return;
    fetch(`/api/registration?id=${regIdParam}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.registration) {
          const r = d.registration;
          if (r.firstName) setFirstName(r.firstName);
          if (r.lastName) setLastName(r.lastName);
          if (r.email) setEmail(r.email);
          if (r.phone) setPhone(r.phone);
          if (r.course) setCourse(r.course);
          if (r.amount) setAmount(r.amount);
          if (stepParam === "3") {
            setStep(3);
          }
        }
      })
      .catch((err) => console.warn("Could not load registration for regId:", err));
  }, [regIdParam, stepParam]);

  function handleModeSelect(opt: ModeOption) {
    setSelectedMode(opt.mode);
    setAmount(opt.amount);
    setAmountLabel(opt.fee);
  }

  // The course's own currency
  const currency = courseItem?.currencyCode || process.env.NEXT_PUBLIC_CURRENCY || "LKR";
  const amountDisplay = useMemo(() => {
    return amount > 0 ? `${currency} ${amount.toLocaleString("en-US")}` : amountLabel || "0";
  }, [amount, amountLabel, currency]);

  // The usual price, shown struck through while a limited-time offer lowers the chosen option
  const selectedFee = courseItem?.fees.find((f) => f.key === selectedFeeKey);
  const originalDisplay =
    selectedFee?.originalDisplay && selectedFee.amount === amount ? selectedFee.originalDisplay : null;

  // How the fee is paid. An offer marked "full payment only" lowers only the full fee; installment
  // plans pay the usual price, split like the server does (whole rupees, remainder on the last part).
  const [paymentType, setPaymentType] = useState<string>("FULL_PAYMENT");
  const paymentTypes = courseItem?.paymentTypes?.length ? courseItem.paymentTypes : ["FULL_PAYMENT"];
  const planOptions = useMemo(() => {
    const full = selectedFee?.amount ?? amount;
    const usual =
      courseItem?.offer?.fullPaymentOnly !== false ? selectedFee?.originalAmount ?? selectedFee?.amount ?? amount : full;
    const split = (total: number, n: number) => {
      const cents = Math.round(total * 100);
      const unit = cents % 100 === 0 ? 100 : 1;
      const each = Math.floor(cents / n / unit) * unit;
      return Array.from({ length: n }, (_, i) => (i === n - 1 ? cents - each * (n - 1) : each) / 100);
    };
    const months = Math.max(2, Math.ceil((courseItem?.durationWeeks || 4) / 4));
    const all = [
      { type: "FULL_PAYMENT", label: "Pay in full", total: full, parts: [full] },
      { type: "TWO_INSTALLMENTS", label: "2 installments", total: usual, parts: split(usual, 2) },
      { type: "MONTHLY", label: `Monthly (${months} payments)`, total: usual, parts: split(usual, months) },
    ];
    return all.filter((o) => paymentTypes.includes(o.type));
  }, [selectedFee, amount, courseItem, paymentTypes]);
  const chosenPlan = planOptions.find((o) => o.type === paymentType) ?? planOptions[0];

  // Group places join a batch: the student picks when it meets, if the course runs more than one
  const [scheduleLabel, setScheduleLabel] = useState("");
  const scheduleOptions = selectedFeeKey?.endsWith("_GROUP") ? courseItem?.schedules ?? [] : [];
  const chosenSchedule =
    scheduleOptions.find((s) => s.label === scheduleLabel)?.label ?? (scheduleOptions.length === 1 ? scheduleOptions[0].label : "");
  const money = (n: number) => `${currency} ${n.toLocaleString("en-US")}`;

  function computeErrors() {
    const e: { [k: string]: string } = {};

    // 1. Course selection validation
    if (!courseItem) {
      e.course = "Please select a course before registering";
    }

    if (modeOptions.length > 0 && !selectedMode) {
      e.mode = "Please select your preferred attendance mode";
    }
    if (scheduleOptions.length > 1 && !chosenSchedule) {
      e.schedule = "Please choose a schedule";
    }

    // 2. Personal Details strict validation
    // Name cannot have numbers or symbols (only letters, spaces, hyphens, periods, apostrophes)
    const NAME_REGEX = /^[A-Za-z\s.'-]+$/;

    if (!firstName.trim()) {
      e.firstName = "First name is required";
    } else if (firstName.trim().length < 2) {
      e.firstName = "First name must be at least 2 characters long";
    } else if (!NAME_REGEX.test(firstName.trim())) {
      e.firstName = "Name cannot contain numbers or symbols";
    }

    if (lastName.trim() && !NAME_REGEX.test(lastName.trim())) {
      e.lastName = "Name cannot contain numbers or symbols";
    }

    // Email strict validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email.trim()) {
      e.email = "Email address is required";
    } else if (!emailRegex.test(email.trim())) {
      e.email = "Please enter a valid email address (e.g. you@example.com)";
    }

    // Mobile / WhatsApp international number validation
    const phoneDigits = phone.replace(/\D/g, "");
    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    if (!phone.trim()) {
      e.phone = "Mobile / WhatsApp number is required";
    } else if (!phoneRegex.test(phone.trim()) || phoneDigits.length < 7 || phoneDigits.length > 16) {
      e.phone = "Please enter a valid international mobile number (e.g. +44 7700 900077)";
    }

    // Date of Birth: any real date in the past
    if (!dob.trim()) {
      e.dob = "Date of birth is required";
    } else {
      const birthDate = new Date(dob);
      if (isNaN(birthDate.getTime()) || birthDate.getFullYear() < 1900) {
        e.dob = "Please select a valid date of birth (YYYY-MM-DD)";
      } else if (birthDate > new Date()) {
        e.dob = "Date of birth cannot be in the future";
      }
    }

    // Country validation
    if (!country.trim()) {
      e.country = "Please select your country of residence / practice";
    }

    // 3. Amount validation (phase 3)
    if (courseItem && amount <= 0) {
      e.amount = "A valid course tuition fee is required";
    }

    return e;
  }

  function validate() {
    const e = computeErrors();
    setErrors(e);
    return e;
  }

  function validateField(key: string) {
    const next = computeErrors()[key];
    setErrors((prev) => {
      const copy = { ...prev };
      if (next) copy[key] = next;
      else delete copy[key];
      return copy;
    });
  }

  function clearError(...keys: string[]) {
    setErrors((prev) => {
      if (!keys.some((k) => prev[k]) && !prev.form) return prev;
      const copy = { ...prev };
      keys.forEach((k) => delete copy[k]);
      delete copy.form;
      return copy;
    });
  }

  function focusField(key: string) {
    const el = document.getElementById(`field-${key}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (el && "focus" in el) (el as HTMLElement).focus({ preventScroll: true });
  }

  function changeStep(next: number) {
    setStep(next);
    setTimeout(() => {
      document.getElementById("registration-progress")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  }

  async function handleNext() {
    const errs = computeErrors();
    const keys = STEP_FIELDS[step];
    const stepErrs: { [k: string]: string } = {};
    keys.forEach((k) => {
      if (errs[k]) stepErrs[k] = errs[k];
    });
    setErrors(stepErrs);
    const firstInvalid = keys.find((k) => stepErrs[k]);
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    if (step === 2) {
      // In-between Process 2 and Process 3: Save draft on VPS and send Pay Later email
      setSavingStep2(true);
      try {
        const courseLabel = selectedMode ? `${course} (${selectedMode})` : course;
        const payload = {
          id: savedRegistrationId || undefined,
          firstName,
          lastName,
          email,
          phone,
          dob,
          country,
          address,
          courseId: idParam,
          course: courseLabel,
          amount,
          mode: selectedMode,
          feeKey: selectedFeeKey,
          paymentType: chosenPlan?.type ?? "FULL_PAYMENT",
          scheduleLabel: chosenSchedule || undefined,
          sendPayLater: true,
        };

        const res = await fetch("/api/registration", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        setSavingStep2(false);

        if (res.status === 409) {
          const errorMsg = data?.error || "An account with this email already exists.";
          setErrors({ form: errorMsg, email: errorMsg });
          focusField("email");
          return;
        }

        if (data?.registration?.id) {
          setSavedRegistrationId(data.registration.id);
          changeStep(3);
        } else {
          const errorMsg = data?.error || "Could not save candidate details. Please review your information.";
          setErrors({ form: errorMsg });
        }
      } catch (err) {
        setSavingStep2(false);
        setErrors({ form: "Network error saving details. Please try again." });
      }
      return;
    }

    changeStep(Math.min(step + 1, 3));
  }

  function handleBack() {
    setErrors({});
    changeStep(Math.max(step - 1, 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step < 3) {
      await handleNext();
      return;
    }
    const errs = validate();
    const firstInvalid = FIELD_ORDER.find((k) => errs[k]);
    if (firstInvalid) {
      const targetStep = stepOfField(firstInvalid);
      if (targetStep !== step) {
        changeStep(targetStep);
        setTimeout(() => focusField(firstInvalid), 100);
      } else {
        focusField(firstInvalid);
      }
      return;
    }
    setLoading(true);

    try {
      const courseLabel = selectedMode ? `${course} (${selectedMode})` : course;

      const payload = {
        id: savedRegistrationId || undefined,
        firstName,
        lastName,
        email,
        phone,
        dob,
        country,
        address,
        courseId: idParam,
        course: courseLabel,
        amount,
        mode: selectedMode,
        feeKey: selectedFeeKey,
        paymentType: chosenPlan?.type ?? "FULL_PAYMENT",
        scheduleLabel: chosenSchedule || undefined,
        sendPayLater: false, // Already sent at Step 2
      };

      const res = await fetch("/api/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setLoading(false);

      if (data?.registration?.id) {
        setSuccessId(data.registration.id);
        setTimeout(() => {
          router.push(`/register/summary?id=${data.registration.id}`);
        }, 500);
      } else {
        const errorMsg = data?.error || "Registration failed. Please check your information.";
        if (errorMsg.toLowerCase().includes("email") || res.status === 409) {
          setErrors({ form: errorMsg, email: errorMsg });
          changeStep(2);
          setTimeout(() => focusField("email"), 150);
        } else {
          setErrors({ form: errorMsg });
        }
      }
    } catch (err) {
      setLoading(false);
      setErrors({ form: "Network error. Please try again." });
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      {/* Top Banner / Heading */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Candidate Registration
        </h1>
        <p className="text-sm md:text-base text-slate-600 mt-2 max-w-xl mx-auto">
          Complete your registration below. Once registered, your profile will be provisioned in the LMS and you will proceed to secure payment.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* ==================================================================== */}
        {/* PROGRESS BAR: Horizontal connected step indicators */}
        {/* ==================================================================== */}
        <div
          id="registration-progress"
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs px-4 sm:px-8 py-5 scroll-mt-6"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          aria-label={`Registration Step ${step}`}
        >
          <div className="flex items-start justify-between w-full max-w-2xl mx-auto">
            {STEPS.map((s, idx) => {
              const done = s.step < step;
              const active = s.step === step;

              return (
                <div key={s.step} className="relative flex flex-col items-center flex-1">
                  {/* Indicator caret above active step */}
                  <div className="h-4 flex items-center justify-center mb-1">
                    {active ? (
                      <ChevronDown className="w-4 h-4 text-brand-600 stroke-[2.5] animate-bounce duration-1000" />
                    ) : (
                      <div className="w-4 h-4" />
                    )}
                  </div>

                  {/* Circle container with vertically centered connecting track lines */}
                  <div className="relative w-full flex items-center justify-center">
                    {/* Left track segment (from previous step's center to this step's center) */}
                    {idx > 0 && (
                      <div className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200 z-0">
                        <div
                          className={`h-full bg-brand-600 transition-all duration-300 ${
                            step >= s.step ? "w-full" : "w-0"
                          }`}
                        />
                      </div>
                    )}

                    {/* Right track segment (from this step's center to next step's center) */}
                    {idx < STEPS.length - 1 && (
                      <div className="absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200 z-0">
                        <div
                          className={`h-full bg-brand-600 transition-all duration-300 ${
                            step > s.step ? "w-full" : "w-0"
                          }`}
                        />
                      </div>
                    )}

                    {/* Step Circle Node */}
                    <button
                      type="button"
                      onClick={() => {
                        if (s.step < step) changeStep(s.step);
                      }}
                      disabled={s.step > step}
                      className={`relative z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                        done
                          ? "bg-brand-600 text-white cursor-pointer hover:bg-brand-700 shadow-2xs"
                          : active
                          ? "bg-brand-600 text-white ring-4 ring-brand-100 shadow-2xs cursor-default"
                          : "bg-white border-2 border-slate-300 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      {done ? (
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[3]" />
                      ) : (
                        <span className="text-xs font-bold">{s.step}</span>
                      )}
                    </button>
                  </div>

                  {/* Step Label below circle */}
                  <span
                    className={`mt-2 text-xs sm:text-sm text-center transition-colors px-1 ${
                      active
                        ? "font-bold text-slate-900"
                        : done
                        ? "font-semibold text-slate-700 cursor-pointer hover:text-brand-700"
                        : "font-medium text-slate-400"
                    }`}
                    onClick={() => {
                      if (s.step < step) changeStep(s.step);
                    }}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ==================================================================== */}
        {/* PHASE 1: FULL COURSE DETAILS & ATTENDANCE FORMAT (NO PRICE) */}
        {/* ==================================================================== */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Course Overview & Syllabus
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Review curriculum highlights and select your preferred attendance format
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Course Title & Header Card (NO PRICE) */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-50 to-brand-50/20 border border-slate-200/80">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {courseItem?.level && (
                      <span className="text-[11px] font-bold text-sky-800 bg-sky-100/80 px-2.5 py-0.5 rounded-full border border-sky-200">
                        {courseItem.level}
                      </span>
                    )}
                    {courseItem?.duration && (
                      <span className="text-[11px] font-medium text-slate-700 bg-white px-2.5 py-0.5 rounded-full border border-slate-200 flex items-center gap-1 shadow-2xs">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        Schedule: {courseItem.duration}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg md:text-xl font-extrabold text-slate-900 tracking-tight">
                    {course || "Selected course"}
                  </h3>

                  {courseItem?.description && (
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed max-w-2xl">
                      {courseItem.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Full Curriculum / Key Topics */}
              {courseItem?.curriculum && courseItem.curriculum.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <BookOpen className="w-4 h-4 text-brand-600" />
                    <span>Comprehensive Curriculum & Core Modules</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {courseItem.curriculum.map((topic: string, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs text-slate-700 hover:bg-slate-50 transition"
                      >
                        <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                        <span className="font-medium leading-snug">{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Limited-time offer */}
              {courseItem?.offer && (
                <div className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-rose-50 via-white to-amber-50 p-4 ring-1 ring-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span aria-hidden="true" className="absolute -top-6 -right-6 -z-10 h-20 w-20 rounded-full bg-rose-200/60 blur-xl" />
                  <div>
                    <span className="text-xs font-bold text-rose-700 block">
                      {courseItem.offer.label || "Limited-time offer"} is on
                    </span>
                    <span className="text-[11px] text-slate-600">
                      Complete your registration and start your payment before the offer ends to keep the offer price.
                    </span>
                  </div>
                  <OfferCountdown endsAt={courseItem.offer.endsAt} className="self-start sm:self-center shrink-0" />
                </div>
              )}

              {/* Target Audience */}
              {courseItem?.targetAudience && courseItem.targetAudience.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Users className="w-4 h-4 text-brand-600" />
                    <span>Who This Course Is For</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {courseItem.targetAudience.map((item: string, idx: number) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-50 text-brand-800 text-xs font-medium border border-brand-200/70"
                      >
                        <Check className="w-3.5 h-3.5 text-brand-600" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Delivery Format & Schedule */}
              {courseItem?.mode && Array.isArray(courseItem.mode) && courseItem.mode.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Clock className="w-4 h-4 text-brand-600" />
                    <span>Session Timings & Format Details</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {courseItem.mode.map((item: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium border border-slate-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Attendance Mode Selection (Without Fee Display) */}
              {modeOptions.length > 0 && (
                <div id="field-mode" tabIndex={-1} className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-800">
                    Choose Your Attendance Format <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {modeOptions.map((opt) => {
                      const isSelected = selectedMode === opt.mode;
                      return (
                        <label
                          key={opt.key}
                          onClick={() => handleModeSelect(opt)}
                          className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="attendanceMode"
                              checked={isSelected}
                              onChange={() => handleModeSelect(opt)}
                              className="accent-brand-600 w-4 h-4 cursor-pointer"
                            />
                            <div>
                              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                                {opt.mode} Attendance
                                {courseItem?.fees.find((f) => f.key === opt.key)?.originalAmount !== undefined && (
                                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                    Offer price
                                  </span>
                                )}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {opt.mode.toLowerCase().includes("online")
                                  ? "Live interactive sessions via Zoom/Vimeo"
                                  : "In-person participation with live roleplay"}
                              </span>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                  {errors.mode && <p className="text-xs text-rose-600 mt-1">{errors.mode}</p>}
                </div>
              )}

              {/* Schedule (Group places, when the course runs more than one timetable) */}
              {scheduleOptions.length > 0 && (
                <div id="field-schedule" tabIndex={-1} className="space-y-3 pt-2 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-800">
                    {scheduleOptions.length > 1 ? "Choose Your Schedule" : "Schedule"} <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {scheduleOptions.map((s) => {
                      const isSelected = chosenSchedule === s.label;
                      return (
                        <label
                          key={s.label}
                          className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                            isSelected
                              ? "border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name="schedule"
                            checked={isSelected}
                            onChange={() => setScheduleLabel(s.label)}
                            className="accent-brand-600 w-4 h-4 mt-0.5 cursor-pointer"
                          />
                          <span>
                            <span className="block text-xs font-bold text-slate-900">{s.label}</span>
                            {s.details && <span className="block text-[11px] text-slate-500">{s.details}</span>}
                            {s.startDate && (
                              <span className="block text-[11px] text-slate-500">
                                Starts {new Date(s.startDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.schedule && <p className="text-xs text-rose-600 mt-1">{errors.schedule}</p>}
                </div>
              )}

              {!courseItem && (
                <div
                  id="field-course"
                  tabIndex={-1}
                  className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    We couldn&apos;t find the selected course. Please choose a course from the{" "}
                    <Link href="/courses" className="font-bold underline">
                      courses page
                    </Link>{" "}
                    to continue.
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PHASE 2: CANDIDATE PERSONAL DETAILS (NO PASSWORD, NO PRICE) */}
        {/* ==================================================================== */}
        {step === 2 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Candidate Information
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Enter your contact and personal information for registration
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-4">
                {/* Names (No numbers or symbols allowed) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      First Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        id="field-firstName"
                        name="firstName"
                        autoComplete="given-name"
                        placeholder="e.g. Sarah"
                        value={firstName}
                        aria-invalid={!!errors.firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          clearError("firstName");
                        }}
                        onBlur={() => validateField("firstName")}
                        className={fieldCls(!!errors.firstName)}
                      />
                    </div>
                    {errors.firstName && <p className="text-xs text-rose-600 mt-1">{errors.firstName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Last Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        id="field-lastName"
                        name="lastName"
                        autoComplete="family-name"
                        placeholder="e.g. Jenkins"
                        value={lastName}
                        aria-invalid={!!errors.lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          clearError("lastName");
                        }}
                        onBlur={() => validateField("lastName")}
                        className={fieldCls(!!errors.lastName)}
                      />
                    </div>
                    {errors.lastName && <p className="text-xs text-rose-600 mt-1">{errors.lastName}</p>}
                  </div>
                </div>

                {/* Email & International Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        id="field-email"
                        name="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        aria-invalid={!!errors.email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearError("email");
                        }}
                        onBlur={() => validateField("email")}
                        className={fieldCls(!!errors.email)}
                      />
                    </div>
                    {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                    <p className="text-[11px] text-slate-400 mt-1">
                      Your course enrollment and receipts will be linked to this email.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Mobile / WhatsApp Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        id="field-phone"
                        name="phone"
                        autoComplete="tel"
                        placeholder="+44 7700 900077 or +94 77 123 4567"
                        value={phone}
                        aria-invalid={!!errors.phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/[^0-9+\s\-()]/g, ""));
                          clearError("phone");
                        }}
                        onBlur={() => validateField("phone")}
                        className={fieldCls(!!errors.phone)}
                      />
                    </div>
                    {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                    <p className="text-[11px] text-slate-400 mt-1">
                      Include country code for international communication.
                    </p>
                  </div>
                </div>

                {/* Country (Custom UISelect) & Date of Birth (Custom UIDatePicker) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div id="field-country" className="relative z-30">
                    <UISelect
                      label="Country of Residence"
                      required
                      searchable
                      searchPlaceholder="Search country..."
                      icon={<Globe className="w-4 h-4 text-slate-400" />}
                      value={country}
                      onChange={(e) => {
                        setCountry(e.target.value);
                        clearError("country");
                      }}
                      error={errors.country}
                      options={ALL_COUNTRIES.map((c) => ({ value: c, label: c }))}
                    />
                  </div>

                  <div id="field-dob" className="relative z-30">
                    <UIDatePicker
                      id="dob"
                      name="dob"
                      label="Date of Birth"
                      required
                      max={maxDobDate}
                      placeholder="YYYY-MM-DD"
                      value={dob}
                      onChange={(e) => {
                        setDob(e.target.value);
                        clearError("dob");
                      }}
                      error={errors.dob}
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="relative z-10">
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Address / City
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      id="field-address"
                      name="address"
                      placeholder="Street name, City, Postal Code"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl text-xs py-2.5 pl-9 pr-3 text-slate-800 font-medium focus:outline-none focus:border-brand-600 focus:bg-white transition"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* PHASE 3: COURSE PRICE DETAILS & SECURE PAYMENT */}
        {/* ==================================================================== */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-xs">
                  3
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Tuition Fee Breakdown & Payment
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Review your fee; you pay by bank transfer on the next page
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Registration Summary Card */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Registration Summary
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block">Selected Course:</span>
                    <span className="font-bold text-slate-900">{course || "Selected course"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Attendance Format:</span>
                    <span className="font-bold text-slate-900">
                      {selectedMode ? `${selectedMode} Attendance` : "Full Program"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Candidate Name:</span>
                    <span className="font-bold text-slate-900">
                      {firstName} {lastName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Registered Email:</span>
                    <span className="font-bold text-slate-900">{email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Contact Phone:</span>
                    <span className="font-bold text-slate-900">{phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Country:</span>
                    <span className="font-bold text-slate-900">{country}</span>
                  </div>
                </div>
              </div>

              {/* How to pay: full fee or an installment plan */}
              {planOptions.length > 1 && (
                <fieldset className="space-y-2">
                  <legend className="text-xs font-bold text-slate-800 mb-2">How would you like to pay?</legend>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {planOptions.map((o) => {
                      const on = chosenPlan?.type === o.type;
                      return (
                        <button
                          key={o.type}
                          type="button"
                          onClick={() => setPaymentType(o.type)}
                          aria-pressed={on}
                          className={`text-left rounded-xl border-2 p-3 transition-colors ${
                            on ? "border-brand-500 bg-brand-50" : "border-slate-200 bg-white hover:border-brand-300"
                          }`}
                        >
                          <span className="block text-xs font-bold text-slate-900">{o.label}</span>
                          <span className="block text-lg font-black text-brand-700 mt-0.5">{money(o.parts[0])}</span>
                          <span className="block text-[11px] text-slate-500">
                            {o.parts.length === 1
                              ? "One payment"
                              : `now, then ${o.parts.length - 1} × ${money(o.parts[o.parts.length - 1])} every 30 days`}
                          </span>
                          {o.parts.length > 1 && <span className="block text-[11px] text-slate-500">Total {money(o.total)}</span>}
                        </button>
                      );
                    })}
                  </div>
                  {courseItem?.offer?.fullPaymentOnly !== false && courseItem?.offer && (
                    <p className="text-[11px] text-slate-500">
                      The {courseItem.offer.label || "offer"} price is for paying the full fee at once. Installment plans use the
                      standard fee.
                    </p>
                  )}
                  <p className="text-[11px] text-slate-500">
                    If an installment is not paid by its due date, access to the course is paused until it is paid.
                  </p>
                </fieldset>
              )}

              {/* Price Details Breakdown */}
              <div className="p-5 rounded-2xl border-2 border-brand-500/30 bg-brand-50/30 space-y-3.5">
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span>Course Tuition Fee{chosenPlan && chosenPlan.parts.length > 1 ? ` (${chosenPlan.label})` : ""}</span>
                  <span className="font-bold text-slate-900">{chosenPlan ? money(chosenPlan.total) : amountDisplay}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span>CITECH LMS Student Portal Provisioning</span>
                  <span className="font-semibold text-brand-700">Included (Free)</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span>Lecture Recordings & Study Materials</span>
                  <span className="font-semibold text-brand-700">Included</span>
                </div>

                <div className="pt-3 border-t border-brand-200/60 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Payable Now</span>
                    <span className="text-[11px] text-slate-500">By bank transfer, on the next page</span>
                  </div>
                  <div className="text-2xl font-black text-brand-700">
                    {chosenPlan ? money(chosenPlan.parts[0]) : amountDisplay}
                  </div>
                </div>
              </div>

              {errors.amount && (
                <p id="field-amount" tabIndex={-1} className="text-xs text-rose-600">
                  {errors.amount}
                </p>
              )}

              {/* How payment works */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2 text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <span>
                  Payment is by <strong>bank transfer</strong>. On the next page you will see our bank details and can upload
                  your bank slip. Your LMS access is set up as soon as the slip is approved.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* STEP NAVIGATION FOOTER (NO PRICE IN STEPS 1 & 2, NO STEP 1 OF 3 LABELS) */}
        {/* ==================================================================== */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              {step === 1 && (
                <span className="text-xs font-medium text-slate-500">
                  Course curriculum highlights & attendance selection
                </span>
              )}
              {step === 2 && (
                <span className="text-xs font-medium text-slate-500">
                  Candidate contact details & country of practice
                </span>
              )}
              {step === 3 && (
                <div>
                  <span className="text-xs font-semibold text-slate-500 block">Total Payable Now</span>
                  <span className="flex items-baseline gap-2">
                    {originalDisplay && (
                      <span className="text-sm font-semibold text-slate-400 line-through">{originalDisplay}</span>
                    )}
                    <span className={`text-xl font-black ${originalDisplay ? "text-rose-600" : "text-brand-700"}`}>
                      {amountDisplay}
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-3">
              {step > 1 && (
                <button
                  key="back"
                  type="button"
                  onClick={handleBack}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition disabled:opacity-60 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}

              {step < 3 && (
                <button
                  key="next"
                  type="button"
                  onClick={handleNext}
                  disabled={!courseItem || savingStep2}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                  {savingStep2 ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Saving & Sending Details...</span>
                    </>
                  ) : (
                    <>
                      <span>{step === 1 ? "Next: Candidate Information" : "Next: Review & Payment"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}

              {step === 3 && (
                <button
                  key="submit"
                  type="submit"
                  disabled={loading || !courseItem}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white font-bold text-sm rounded-xl shadow-md transition disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Registering & Initializing Checkout...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Proceed to Payment</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {errors.form && (
            <div className="p-3 mt-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{errors.form}</span>
            </div>
          )}

          {successId && (
            <div className="p-3 mt-4 bg-brand-50 border border-brand-200 rounded-xl text-xs text-brand-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Registration completed! Forwarding to secure payment checkout...</span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
