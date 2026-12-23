import { NextResponse } from "next/server";
import { listCourses } from "@/lib/citech";
import type { CourseMenuItem } from "@/data/courseCategories";

export const dynamic = "force-dynamic";

/** The active courses that have a category, for the navigation bar's Courses menu */
export async function GET() {
    const courses = await listCourses();
    if (courses === null) {
        return NextResponse.json({ error: "Courses are temporarily unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
    const items: CourseMenuItem[] = courses.flatMap((c) => (c.category ? [{ id: c.id, title: c.title, category: c.category }] : []));
    // Every page loads this, so the CDN keeps it for a minute
    return NextResponse.json(items, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
