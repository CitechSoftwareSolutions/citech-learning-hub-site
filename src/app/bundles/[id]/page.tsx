import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Package } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlassCard } from "@/components/GlassCard";
import { CourseCoverImage } from "@/components/CourseCoverImage";
import { getBundle } from "@/lib/bundles";
import { BundleRegisterForm } from "./BundleRegisterForm";

// Always live: the bundle may end or be changed in the LMS at any time
export const dynamic = "force-dynamic";

export default async function BundlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getBundle(id);
  if (lookup.status === "not_found") notFound();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50/60 py-12 px-4">
        {lookup.status === "unavailable" ? (
          <div className="flex justify-center">
            <GlassCard className="p-10 text-center max-w-xl" variant="panel">
              <p className="text-gray-900 font-semibold mb-6">
                This bundle is temporarily unavailable. Please try again in a few minutes.
              </p>
              <Link href="/courses" className="btn-primary">
                See all courses
              </Link>
            </GlassCard>
          </div>
        ) : (
          <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
            <section>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                <Package className="h-3.5 w-3.5" /> Bundle offer
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold text-ink-900">{lookup.bundle.title}</h1>
              {lookup.bundle.description && <p className="mt-2 text-ink-600">{lookup.bundle.description}</p>}
              <h2 className="mt-8 mb-3 text-sm font-bold uppercase tracking-wider text-ink-500">
                {lookup.bundle.courses.length - lookup.bundle.choices.reduce((n, g) => n + g.courseIds.length - 1, 0)} courses included
              </h2>
              <ul className="space-y-3">
                {lookup.bundle.courses.map((c) => (
                  <li key={c.courseId} className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-3 shadow-soft">
                    <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl">
                      <CourseCoverImage
                        src={c.coverImageUrl}
                        alt={`${c.courseName} cover`}
                        className="absolute inset-0"
                        fallbackClassName="bg-gradient-to-br from-brand-500 to-indigo-600"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink-900">{c.courseName}</p>
                      {c.choiceGroup && (
                        <p className="text-xs font-semibold text-brand-700">Choose one for {c.choiceGroup}</p>
                      )}
                      <p className="flex items-center gap-1 text-xs text-ink-500">
                        <Clock className="h-3.5 w-3.5" /> {c.durationWeeks} weeks
                      </p>
                    </div>
                    <Link href={`/courses/${c.id}`} className="text-sm font-semibold text-brand-700 hover:underline">
                      Details
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 space-y-2 text-sm text-ink-600">
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> One bank transfer and one slip for every course
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> All courses appear in one LMS account once the slip is approved
                </li>
              </ul>
            </section>
            <BundleRegisterForm bundle={lookup.bundle} />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
