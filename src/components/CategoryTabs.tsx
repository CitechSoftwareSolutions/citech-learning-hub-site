import Link from "next/link";
import { COURSE_CATEGORIES, categoryHref, type CourseCategory } from "@/data/courseCategories";
import { cn } from "@/lib/utils";

/** Switches between all courses and one category; `current` is null on the full list */
export function CategoryTabs({ current }: { current: CourseCategory | null }) {
    const tabs = [
        { href: "/courses", label: "All courses", active: current === null },
        ...COURSE_CATEGORIES.map((c) => ({ href: categoryHref(c), label: c.label, active: c.key === current })),
    ];
    return (
        <nav aria-label="Course categories" className="mb-10 flex flex-wrap justify-center gap-2">
            {tabs.map((tab) => (
                <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={tab.active ? "page" : undefined}
                    className={cn(
                        "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                        tab.active ? "border-brand-600 bg-brand-600 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700"
                    )}
                >
                    {tab.label}
                </Link>
            ))}
        </nav>
    );
}
