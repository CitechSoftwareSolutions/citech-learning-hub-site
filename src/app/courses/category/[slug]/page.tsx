import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CategoryTabs } from "@/components/CategoryTabs";
import { CourseCatalogue } from "@/components/CourseCatalogue";
import { PageHeader } from "@/components/PageHeader";
import { findCategoryBySlug } from "@/data/courseCategories";
import { listCourses } from "@/lib/citech";
import { listBundles } from "@/lib/bundles";

export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const category = findCategoryBySlug((await params).slug);
    return category ? { title: `${category.label} courses | CITECH Learning Hub`, description: category.description } : {};
}

/** Every course of one category */
export default async function CourseCategoryPage({ params }: PageProps) {
    const category = findCategoryBySlug((await params).slug);
    if (!category) notFound();

    const [all, allBundles] = await Promise.all([listCourses(), listBundles()]);
    const courses = all?.filter((c) => c.category === category.key) ?? null;
    // A bundle belongs here when all of its courses do
    const ids = new Set(courses?.map((c) => c.id));
    const bundles = allBundles.filter((b) => b.courses.every((c) => ids.has(c.id)));

    return (
        <>
            <Navbar />
            <main className="min-h-screen">
                <PageHeader eyebrow="Courses" title={`${category.label} courses`} description={category.description} />
                <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                    <CategoryTabs current={category.key} />
                    <CourseCatalogue courses={courses} bundles={bundles} emptyText={`${category.label} courses are coming soon.`} />
                </div>
            </main>
            <Footer />
        </>
    );
}
