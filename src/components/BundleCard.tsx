import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { OfferCountdown } from "@/components/OfferCountdown";
import { CourseCoverImage } from "@/components/CourseCoverImage";
import { bestPrice, formatMoney, type Bundle } from "@/lib/bundles";

/** A bundle offer on the Courses page: its courses, the saving and when it ends */
export function BundleCard({ bundle }: { bundle: Bundle }) {
  const price = bestPrice(bundle);
  const endsAt = [bundle.full?.endsAt, bundle.installment?.endsAt].filter((d): d is string => Boolean(d)).sort().pop();
  const saving = price ? price.listTotal - price.price : 0;

  return (
    <Link
      href={`/bundles/${bundle.bundleId}`}
      className="group block rounded-2xl overflow-hidden border border-brand-100 bg-white shadow-soft hover:shadow-lift hover:-translate-y-0.5 transition-all"
    >
      <div className="grid grid-cols-2 gap-px bg-brand-100">
        {bundle.courses.slice(0, 2).map((c) => (
          <div key={c.courseId} className="relative aspect-video">
            <CourseCoverImage src={c.coverImageUrl} alt={`${c.courseName} cover`} className="absolute inset-0" fallbackClassName="bg-gradient-to-br from-brand-500 to-indigo-600" />
          </div>
        ))}
      </div>
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            <Package className="h-3.5 w-3.5" />
            {bundle.courses.length - bundle.choices.reduce((n, g) => n + g.courseIds.length - 1, 0)} courses
          </span>
          {endsAt && <OfferCountdown endsAt={endsAt} />}
        </div>
        <h3 className="font-display text-lg font-extrabold text-ink-900 leading-snug">{bundle.title}</h3>
        <p className="mt-1 text-sm text-ink-600 line-clamp-2">{[
            ...bundle.courses.filter((c) => !c.choiceGroup).map((c) => c.courseName),
            ...bundle.choices.map(
              (g) => `${g.label} (${g.courseIds.map((id) => bundle.courses.find((c) => c.courseId === id)?.courseName).filter(Boolean).join(" or ")})`
            ),
          ].join(" + ")}</p>
        <div className="mt-4 flex items-end justify-between gap-3">
          {price ? (
            <div>
              <p className="text-xs text-ink-500 line-through">{formatMoney(price.listTotal, bundle.currencyCode)}</p>
              <p className="text-lg font-extrabold text-brand-700 whitespace-nowrap">{formatMoney(price.price, bundle.currencyCode)}</p>
              {saving > 0 && (
                <p className="text-xs font-bold text-emerald-600">Save {formatMoney(saving, bundle.currencyCode)}</p>
              )}
            </div>
          ) : (
            <span />
          )}
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-brand-700 font-bold text-sm group-hover:gap-2.5 transition-all">
            View bundle <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

/** The bundle offers band on the Courses page */
export function BundleSection({ bundles }: { bundles: Bundle[] }) {
  if (bundles.length === 0) return null;
  return (
    <section aria-labelledby="bundles-heading" className="relative isolate mb-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-3xl">
        <span className="absolute -top-10 left-10 h-48 w-48 rounded-full blur-3xl bg-brand-200/50" />
        <span className="absolute -bottom-12 right-16 h-56 w-56 rounded-full blur-3xl bg-indigo-200/40" />
      </div>
      <div className="rounded-3xl border border-brand-100 bg-brand-50/40 p-5 sm:p-8">
        <h2 id="bundles-heading" className="flex items-center gap-2 font-display text-xl font-extrabold text-ink-900 mb-1">
          <Package className="h-5 w-5 text-brand-600" aria-hidden="true" />
          Bundle Offers
        </h2>
        <p className="text-sm text-ink-600 mb-6">Take these courses together and pay less than buying them one by one.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bundles.map((b) => (
            <BundleCard key={b.bundleId} bundle={b} />
          ))}
        </div>
      </div>
    </section>
  );
}
