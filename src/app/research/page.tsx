import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlassCard } from "@/components/GlassCard";
import { Lightbulb, BookOpen, FileText } from "lucide-react";

export default function ResearchPage() {
    return (
        <>
            <Navbar />
            <main className="min-h-screen py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">Research at CITECH Learning Hub</h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Exploring better ways to teach, learn and assess.
                        </p>
                    </div>

                    <div className="space-y-12">
                        {/* Featured Research */}
                        <section>
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Projects</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <GlassCard className="p-8" variant="panel">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="p-3 rounded-lg bg-brand-100/50 text-brand-700">
                                            <Lightbulb className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900">Active Learning in Practice</h3>
                                    </div>
                                    <p className="text-gray-600 mb-4">
                                        Measuring how short practice questions and spaced revision inside the LMS
                                        improve long-term recall compared with lectures alone.
                                    </p>
                                    <span className="text-sm font-medium text-brand-600">Ongoing • Started 2024</span>
                                </GlassCard>

                                <GlassCard className="p-8" variant="panel">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="p-3 rounded-lg bg-accent-100/50 text-accent-700">
                                            <BookOpen className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900">Blended Learning Outcomes</h3>
                                    </div>
                                    <p className="text-gray-600 mb-4">
                                        Comparing results of online, physical and blended course formats to help
                                        every learner choose the format that suits them best.
                                    </p>
                                    <span className="text-sm font-medium text-accent-600">Published • 2025</span>
                                </GlassCard>
                            </div>
                        </section>

                        {/* Recent Publications */}
                        <section>
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Publications</h2>
                            <div className="grid grid-cols-1 gap-4">
                                {[1, 2, 3].map((i) => (
                                    <GlassCard key={i} className="p-6 flex items-start gap-4">
                                        <FileText className="h-6 w-6 text-gray-500 mt-1 flex-shrink-0" />
                                        <div>
                                            <h4 className="text-lg font-semibold text-gray-900 hover:text-brand-600 cursor-pointer transition-colors">
                                                Recorded Sessions and Learner Engagement in Blended Courses
                                            </h4>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Sample publication • Vol 4{i}, Issue {i} • CITECH Learning Hub
                                            </p>
                                        </div>
                                    </GlassCard>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}
