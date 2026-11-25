import Link from "next/link";
import {
  ArrowRight,
  Users,
  Award,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  ClipboardCheck,
  Lightbulb,
  Layers,
  CheckCircle2,
  PlayCircle,
  Presentation,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SectionHeading } from "@/components/PageHeader";
import { TypewriterEffect } from "@/components/TypewriterEffect";
import { TestimonialCard } from "@/components/TestimonialCard";
import { SessionGallery } from "@/components/SessionGallery";
import { EducationBackdrop } from "@/components/EducationBackdrop";
import { testimonials } from "@/data/testimonials";
import { PosterSlideshow } from "@/components/PosterSlideshow";
import { getFeaturedSlides } from "@/lib/featured";
import { SITE } from "@/lib/site";

const pathways = [
  {
    href: "/courses",
    icon: BookOpen,
    title: "Browse courses",
    text: "Structured programmes with live sessions, recordings, study materials and practice questions.",
    cta: "View courses",
  },
  {
    href: "/exams",
    icon: CalendarCheck,
    title: "Book a mock exam",
    text: "Test yourself under real exam conditions and reserve your seat online.",
    cta: "See mock exams",
  },
  {
    href: SITE.lmsUrl,
    icon: GraduationCap,
    title: "Enter the LMS portal",
    text: "Already enrolled? Continue your lessons, quizzes and practice questions.",
    cta: "Go to the portal",
  },
];

const reasons = [
  {
    icon: ClipboardCheck,
    title: "Outcome-focused",
    text: "Every course is built around clear learning outcomes and the assessments you are working towards.",
    tone: "bg-accent-50 text-accent-700 ring-accent-100",
  },
  {
    icon: Lightbulb,
    title: "Experienced educators",
    text: "Learn from instructors who know their subject and know how to teach it.",
    tone: "bg-brand-50 text-brand-700 ring-brand-100",
  },
  {
    icon: Layers,
    title: "Learn your way",
    text: "Online or in person, individual or group: recordings and materials stay with you in the LMS.",
    tone: "bg-ink-50 text-ink-700 ring-ink-100",
  },
];

const steps = [
  { title: "Choose your programme", text: "Pick the course, workshop or mock exam that fits your goals and schedule." },
  { title: "Register and pay online", text: "Secure card payment. Your confirmation and LMS login details arrive by email." },
  { title: "Learn and practise", text: "Join sessions, watch recordings, download materials and test yourself in the LMS." },
];

// Featured items come live from the LMS, so this page is rendered on each visit
export const dynamic = "force-dynamic";

export default async function Home() {
  const featuredSlides = await getFeaturedSlides();

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        {/* Hero */}
        <section className="relative isolate overflow-hidden bg-white">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-grid-faint [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
          <div aria-hidden="true" className="absolute -right-32 -top-32 -z-10 h-[520px] w-[520px] rounded-full bg-brand-100/70 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-40 left-0 -z-10 h-[420px] w-[420px] rounded-full bg-accent-100/60 blur-3xl" />
          <EducationBackdrop tone="light" />

          <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-16 lg:px-8 lg:py-20">
            <div className="order-2 lg:order-1">
              <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-800">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
                </span>
                Courses · Workshops · Mock exams
              </span>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] text-ink-900 sm:text-5xl lg:text-[3.5rem]">
                Learn with structure,{" "}
                <span className="text-brand-600">succeed</span> with confidence
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
                {SITE.name} brings expert-led courses, live workshops and realistic mock exams together with a
                learning portal that keeps every lesson, recording and practice question in one place.
              </p>

              {/* Rotating highlight */}
              <div className="mt-6 flex min-h-[4.5rem] max-w-xl items-start gap-3 rounded-xl border border-ink-100 bg-ink-50/70 px-4 py-3">
                <PlayCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                <TypewriterEffect
                  texts={[
                    "Structured courses designed around clear learning outcomes",
                    "Live online and in-person sessions with experienced educators",
                    "Recordings and study materials available any time in the LMS",
                    "Practice questions with instant feedback and explanations",
                    "Mock exams that mirror the real thing",
                    "Track your progress and see where to focus next",
                    "Individual & group learning options",
                  ]}
                  speed={70}
                  pause={2400}
                  className="text-sm font-medium leading-relaxed text-ink-700 sm:text-base"
                />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/courses" className="btn-primary group !px-7 !py-3.5 text-base">
                  Explore courses
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link href="/signup" className="btn-secondary !px-7 !py-3.5 text-base">
                  Sign up for free
                </Link>
              </div>

              {/* Trust strip */}
              <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-ink-100 pt-8">
                {[
                  { icon: Award, value: "Expert", label: "Qualified educators" },
                  { icon: Users, value: "1000+", label: "Learners guided" },
                  { icon: TrendingUp, value: "High", label: "Pass rates" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <stat.icon className="mb-2 h-5 w-5 text-brand-600" aria-hidden="true" />
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="font-display text-xl font-extrabold leading-none text-ink-900 sm:text-2xl">{stat.value}</dd>
                    <p className="mt-1.5 text-xs leading-snug text-ink-500">{stat.label}</p>
                  </div>
                ))}
              </dl>
            </div>

            {/* Poster */}
            <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
              <div className="relative w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[480px]">
                <div aria-hidden="true" className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-brand-200 to-accent-200 opacity-70 blur-2xl" />
                {featuredSlides.length > 0 ? (
                  <div className="relative">
                    <PosterSlideshow
                      slides={featuredSlides}
                      intervalMs={5000}
                      className="shadow-lift ring-1 ring-ink-100"
                    />
                  </div>
                ) : (
                  <div className="relative rounded-2xl border border-ink-100 bg-white p-6 shadow-lift sm:p-7">
                    <p className="eyebrow mb-4">What&apos;s on</p>
                    <ul className="space-y-3">
                      {[
                        { href: "/courses", icon: BookOpen, title: "Courses", text: "Structured programmes with recordings and materials" },
                        { href: "/workshops", icon: Presentation, title: "Workshops", text: "Focused live sessions, online or in person" },
                        { href: "/exams", icon: CalendarCheck, title: "Mock exams", text: "Practise under real exam conditions" },
                      ].map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="group flex items-center gap-4 rounded-xl border border-ink-100 p-4 transition-all hover:border-brand-200 hover:bg-brand-50/60"
                          >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                              <item.icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-display font-extrabold text-ink-900">{item.title}</span>
                              <span className="block text-sm leading-snug text-ink-600">{item.text}</span>
                            </span>
                            <ArrowRight className="h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-brand-700" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Where to start */}
        <section className="relative -mt-px border-y border-ink-100 bg-ink-50/60 py-16 sm:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Get started"
              title="Where would you like to begin?"
              description="Everything you need for your learning journey, in one place."
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {pathways.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="group flex flex-col rounded-2xl border border-ink-100 bg-white p-7 shadow-soft transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <p.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-ink-900">{p.title}</h3>
                  <p className="mt-2 flex-grow text-sm leading-relaxed text-ink-600">{p.text}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    {p.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section className="bg-white py-16 sm:py-24">
          <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <span className="eyebrow mb-3">About us</span>
              <h2 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl md:text-4xl">
                About {SITE.name}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ink-600 sm:text-lg">
                {SITE.name} is a learning platform for students and professionals who want structured, well-supported
                study, whether they are preparing for an exam, building a new skill or advancing their career.
              </p>
              <p className="mt-4 text-base leading-relaxed text-ink-600 sm:text-lg">
                Our courses combine live teaching with an online portal for recordings, materials, practice questions
                and mock exams, so learning continues between sessions.
              </p>
              <Link href="/staff" className="btn-secondary mt-8">
                Meet our educators
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 to-white p-7 sm:p-9">
              <p className="text-sm font-bold uppercase tracking-wider text-brand-800">Our emphasis</p>
              <ul className="mt-5 space-y-5">
                {[
                  ["Clear outcomes", "Know what you are aiming for and how you will be assessed."],
                  ["Active practice", "Apply what you learn with questions, exercises and mock exams."],
                  ["Steady progress", "Track your results and see exactly where to focus next."],
                ].map(([title, text]) => (
                  <li key={title} className="flex gap-4">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink-900">{title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-600">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Why choose us */}
        <section className="border-y border-ink-100 bg-ink-50/60 py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Why us" title={`Why choose ${SITE.name}`} />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {reasons.map((r) => (
                <div key={r.title} className="rounded-2xl border border-ink-100 bg-white p-8 shadow-soft">
                  <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ring-1 ${r.tone}`}>
                    <r.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-ink-900">{r.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-600">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="bg-white py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="How it works" title="From registration to results in three steps" />
            <ol className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title} className="relative">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 font-display text-lg font-extrabold text-white shadow-sm">
                    {i + 1}
                  </span>
                  {i < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-16 right-0 top-6 hidden border-t-2 border-dashed border-brand-200 md:block"
                    />
                  )}
                  <h3 className="mt-5 font-display text-lg font-extrabold text-ink-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Session Gallery */}
        <SessionGallery />

        {/* Testimonials Preview */}
        <section className="bg-white py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Success stories" title="What our learners say" />

            <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {testimonials.slice(0, 3).map((testimonial) => (
                <TestimonialCard key={testimonial.id} testimonial={testimonial} />
              ))}
            </div>

            <div className="text-center">
              <Link href="/testimonials" className="inline-flex items-center gap-2 font-semibold text-brand-700 transition-colors hover:text-brand-800">
                View all success stories <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-4 pb-4 sm:px-6 lg:px-8">
          <div className="container mx-auto">
            <div className="relative isolate overflow-hidden rounded-3xl bg-ink-900 px-6 py-14 text-center sm:px-12 sm:py-20">
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-ink-900 via-ink-900 to-brand-900" />
              <div aria-hidden="true" className="absolute -left-20 -top-20 -z-10 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl" />
              <div aria-hidden="true" className="absolute -bottom-24 -right-16 -z-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
              <EducationBackdrop tone="dark" />
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold text-white md:text-4xl">
                Ready to take the next step?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-ink-200 sm:text-lg">
                Contact us today to enrol in an upcoming course and start your journey towards your goals.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-ink-900 shadow-sm transition-colors hover:bg-brand-50"
                >
                  Contact us to enrol
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Browse courses
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
