/** The course categories set in the LMS, in the order the website shows them */
export const COURSE_CATEGORIES = [
    { key: "AFTER_OL", slug: "after-ol", label: "After O/L", description: "Courses to start with once you have finished your O/L exams." },
    { key: "AFTER_AL", slug: "after-al", label: "After A/L", description: "Courses to take after your A/Ls, before university or your first job." },
    { key: "PROFESSIONAL", slug: "professional", label: "Professional", description: "Courses for working professionals building new skills." },
    { key: "UNDERGRADUATE", slug: "undergraduate", label: "Undergraduate", description: "Courses that support your degree studies." },
    { key: "POSTGRADUATE", slug: "postgraduate", label: "Post Graduate", description: "Courses for postgraduate students and graduates going further." },
] as const;

export type CourseCategoryInfo = (typeof COURSE_CATEGORIES)[number];
export type CourseCategory = CourseCategoryInfo["key"];

export function toCourseCategory(value: unknown): CourseCategory | null {
    return COURSE_CATEGORIES.find((c) => c.key === value)?.key ?? null;
}

export function findCategoryBySlug(slug: string): CourseCategoryInfo | undefined {
    return COURSE_CATEGORIES.find((c) => c.slug === slug);
}

export function findCategory(key: CourseCategory | null): CourseCategoryInfo | undefined {
    return COURSE_CATEGORIES.find((c) => c.key === key);
}

export function categoryHref(category: CourseCategoryInfo): string {
    return `/courses/category/${category.slug}`;
}

/** One course in the navigation menu (GET /api/course-menu) */
export interface CourseMenuItem {
    id: string;
    title: string;
    category: CourseCategory;
}
