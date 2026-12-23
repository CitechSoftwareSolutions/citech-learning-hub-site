import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CategoryTabs } from "@/components/CategoryTabs";
import { CourseCatalogue } from "@/components/CourseCatalogue";
import { PageHeader } from "@/components/PageHeader";
import { listCourses } from "@/lib/citech";
import { listBundles } from "@/lib/bundles";

// Rendered on every visit so courses added or changed in the LMS appear at once
// (and a build that cannot reach CITech never freezes the page as static)
export const dynamic = "force-dynamic";

export default async function CoursesPage() {
    const [courses, bundles] = await Promise.all([listCourses(), listBundles()]);

    return (
        <>
            <Navbar />
            <main className="min-h-screen">
                <PageHeader
                    eyebrow="Courses"
                    title="Our programmes"
                    description="Explore our range of courses designed to help you learn, practise and progress."
                />
                <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                    <CategoryTabs current={null} />
                    <CourseCatalogue courses={courses} bundles={bundles} emptyText="New courses are coming soon." />
                </div>
            </main>
            <Footer />
        </>
    );
}
