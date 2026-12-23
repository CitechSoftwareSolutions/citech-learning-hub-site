"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { COURSE_CATEGORIES, categoryHref, type CourseCategory, type CourseMenuItem } from "@/data/courseCategories";
import { cn } from "@/lib/utils";

/** The menu's courses: "loading" until they arrive, null when they cannot be loaded */
type MenuCourses = CourseMenuItem[] | "loading" | null;

/** Loads the menu's courses once per page view */
export function useCourseMenu(): MenuCourses {
    const [courses, setCourses] = useState<MenuCourses>("loading");
    useEffect(() => {
        let cancelled = false;
        fetch("/api/course-menu")
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => !cancelled && setCourses(Array.isArray(data) ? data : null))
            .catch(() => !cancelled && setCourses(null));
        return () => {
            cancelled = true;
        };
    }, []);
    return courses;
}

function CategoryCourses({ category, courses, onNavigate, className }: { category: CourseCategory; courses: MenuCourses; onNavigate: () => void; className: string }) {
    if (courses === "loading") return <p className="px-3 py-2 text-sm text-ink-500">Loading courses…</p>;
    if (courses === null) return <p className="px-3 py-2 text-sm text-ink-500">Courses could not be loaded. Open the category to see them.</p>;
    const items = courses.filter((c) => c.category === category);
    if (items.length === 0) return <p className="px-3 py-2 text-sm text-ink-500">Courses are coming soon.</p>;
    return (
        <ul>
            {items.map((course) => (
                <li key={course.id}>
                    <Link href={`/courses/${course.id}`} onClick={onNavigate} className={className}>
                        {course.title}
                    </Link>
                </li>
            ))}
        </ul>
    );
}

/** Desktop: "Courses" opens the categories on hover or focus; the pointed category lists its courses beside them */
export function CoursesMenu({ courses, active }: { courses: MenuCourses; active: boolean }) {
    const [open, setOpen] = useState(false);
    const [current, setCurrent] = useState<CourseCategory>(COURSE_CATEGORIES[0].key);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const currentInfo = COURSE_CATEGORIES.find((c) => c.key === current)!;

    const cancelClose = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current);
    };
    const show = () => {
        cancelClose();
        setOpen(true);
    };
    const close = () => {
        cancelClose();
        setOpen(false);
    };
    useEffect(() => cancelClose, []);

    return (
        <div
            className="relative"
            onMouseEnter={show}
            // A short delay, so cutting a corner with the pointer does not close the menu
            onMouseLeave={() => {
                cancelClose();
                closeTimer.current = setTimeout(() => setOpen(false), 150);
            }}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) close();
            }}
            onKeyDown={(e) => {
                if (e.key === "Escape") close();
            }}
        >
            <div
                className={cn(
                    "flex items-center rounded-lg text-sm font-semibold transition-colors",
                    active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                )}
            >
                <Link href="/courses" onClick={close} aria-current={active ? "page" : undefined} className="py-2 pl-2.5 pr-1">
                    Courses
                </Link>
                <button
                    type="button"
                    onClick={() => (open ? close() : show())}
                    aria-expanded={open}
                    aria-controls="courses-menu"
                    aria-label="Show course categories"
                    className="rounded-lg py-2.5 pr-2"
                >
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
                </button>
            </div>

            {open && (
                <div id="courses-menu" className="absolute left-0 top-full z-50 pt-2">
                    <div className="grid w-[600px] grid-cols-[210px_1fr] overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift">
                        <ul className="border-r border-ink-100 bg-ink-50/60 p-2">
                            {COURSE_CATEGORIES.map((category) => (
                                <li key={category.key}>
                                    <Link
                                        href={categoryHref(category)}
                                        onMouseEnter={() => setCurrent(category.key)}
                                        onFocus={() => setCurrent(category.key)}
                                        onClick={close}
                                        className={cn(
                                            "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                                            current === category.key ? "bg-white text-brand-700 shadow-sm" : "text-ink-700"
                                        )}
                                    >
                                        {category.label}
                                        <ChevronRight className="h-4 w-4 text-ink-400" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="flex max-h-[60vh] flex-col p-2">
                            <div className="min-h-0 flex-1 overflow-y-auto">
                                <CategoryCourses
                                    category={current}
                                    courses={courses}
                                    onNavigate={close}
                                    className="block rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
                                />
                            </div>
                            <Link
                                href={categoryHref(currentInfo)}
                                onClick={close}
                                className="mt-2 flex items-center gap-1.5 border-t border-ink-100 px-3 pb-1 pt-3 text-sm font-semibold text-brand-700 hover:text-brand-800"
                            >
                                View all {currentInfo.label} courses
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/** Phones and tablets: there is no hover, so each category has an arrow that opens its courses */
export function CoursesMenuMobile({ courses, active, onNavigate }: { courses: MenuCourses; active: boolean; onNavigate: () => void }) {
    const [opened, setOpened] = useState<CourseCategory | null>(null);
    return (
        <div>
            <Link
                href="/courses"
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                    "block rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                    active ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-ink-50"
                )}
            >
                Courses
            </Link>
            <ul className="ml-4 mt-1 border-l border-ink-100 pl-2">
                {COURSE_CATEGORIES.map((category) => {
                    const isOpen = opened === category.key;
                    return (
                        <li key={category.key}>
                            <div className="flex items-center">
                                <Link href={categoryHref(category)} onClick={onNavigate} className="flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink-700 hover:bg-ink-50">
                                    {category.label}
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setOpened(isOpen ? null : category.key)}
                                    aria-expanded={isOpen}
                                    aria-label={`Show ${category.label} courses`}
                                    className="rounded-lg p-3 text-ink-500 hover:bg-ink-50"
                                >
                                    <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                                </button>
                            </div>
                            {isOpen && (
                                <div className="pb-2 pl-3">
                                    <CategoryCourses
                                        category={category.key}
                                        courses={courses}
                                        onNavigate={onNavigate}
                                        className="block rounded-lg px-3 py-2 text-sm text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                                    />
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
