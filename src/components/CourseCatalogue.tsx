import Link from "next/link";
import { Gift } from "lucide-react";
import { BundleSection } from "@/components/BundleCard";
import { CourseCard } from "@/components/CourseCard";
import { CourseHighlightSection } from "@/components/CourseHighlightSection";
import { OfferCard } from "@/components/OfferCard";
import type { Course } from "@/data/courses";
import type { Bundle } from "@/lib/bundles";

/**
 * Course cards with their promotion bands, for the full course list and for one category.
 * `courses` is null when the LMS cannot be reached.
 */
export function CourseCatalogue({ courses, bundles, emptyText }: { courses: Course[] | null; bundles: Bundle[]; emptyText: string }) {
    if (courses === null) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border border-ink-100 bg-white p-10 text-center shadow-soft">
                <p className="font-display text-lg font-extrabold text-ink-900 mb-2">Our course list is temporarily unavailable</p>
                <p className="text-sm text-ink-600 mb-6">Please try again in a few minutes, or contact us and we&apos;ll help you enroll.</p>
                <Link
                    href="/contact"
                    className="btn-primary"
                >
                    Contact Us
                </Link>
            </div>
        );
    }

    const offers = courses.filter((c) => c.isFree);
    // Limited-time offers and featured courses are separate promotions with separate bands.
    // A course that is both is shown once, under offers (the offer runs out), still wearing
    // its Featured pill. Offers ending soonest come first.
    const paid = courses.filter((c) => !c.isFree);
    const offerCourses = paid
        .filter((c) => c.offer !== null)
        .sort((a, b) => Date.parse(a.offer!.endsAt) - Date.parse(b.offer!.endsAt));
    const featuredCourses = paid.filter((c) => c.isFeatured && c.offer === null);
    const paidCourses = paid.filter((c) => !c.isFeatured && c.offer === null);

    return (
        <>
            <BundleSection bundles={bundles} />
            <CourseHighlightSection kind="offers" courses={offerCourses} />
            <CourseHighlightSection kind="featured" courses={featuredCourses} />
            <div className={`grid grid-cols-1 gap-10 items-start ${offers.length > 0 ? "lg:grid-cols-[400px_minmax(0,1fr)]" : ""}`}>
                {/* Offers — free courses from the LMS, sticky on desktop, newest first */}
                {offers.length > 0 && (
                    <div className="lg:sticky lg:top-24 space-y-6">
                        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-ink-900">
                            <Gift className="h-5 w-5 text-rose-500" />
                            Free Courses
                        </h2>
                        {offers.map((offer) => (
                            <OfferCard key={offer.id} course={offer} />
                        ))}
                    </div>
                )}

                {/* Regular course grid */}
                {paidCourses.length > 0 ? (
                    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${offers.length > 0 ? "" : "lg:grid-cols-3"}`}>
                        {paidCourses.map((course) => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                ) : courses.length + bundles.length === 0 ? (
                    <p className="text-center text-ink-600">{emptyText}</p>
                ) : null}
            </div>
        </>
    );
}
