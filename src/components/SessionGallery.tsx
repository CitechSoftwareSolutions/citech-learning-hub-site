"use client";

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Presentation, Users, MonitorPlay, BookOpenCheck, PenLine, type LucideIcon } from 'lucide-react';

type Slide = {
    title: string;
    text: string;
    icon: LucideIcon;
    /** Background gradient used when there is no photo */
    gradient: string;
    /** Optional photo (path under /public). When set it replaces the illustration. */
    image?: string;
};

// Swap in real class photos by setting `image` on any slide.
const sessionImages: Slide[] = [
    { title: 'Interactive lectures', text: 'Clear explanations with time for questions', icon: Presentation, gradient: 'from-brand-600 to-brand-800' },
    { title: 'Hands-on workshops', text: 'Practise skills in small, guided groups', icon: PenLine, gradient: 'from-accent-500 to-brand-700' },
    { title: 'Live online classes', text: 'Join from anywhere, watch the recording later', icon: MonitorPlay, gradient: 'from-brand-500 to-ink-800' },
    { title: 'Study groups', text: 'Learn together and keep each other on track', icon: Users, gradient: 'from-ink-700 to-brand-600' },
    { title: 'Practice questions', text: 'Instant feedback and explanations', icon: BookOpenCheck, gradient: 'from-brand-700 to-accent-600' },
];

export function SessionGallery() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);

    const nextSlide = useCallback(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % sessionImages.length);
    }, []);

    const prevSlide = useCallback(() => {
        setCurrentIndex((prevIndex) =>
            prevIndex === 0 ? sessionImages.length - 1 : prevIndex - 1
        );
    }, []);

    // Auto-play functionality
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isAutoPlaying) {
            interval = setInterval(nextSlide, 5000);
        }
        return () => clearInterval(interval);
    }, [isAutoPlaying, nextSlide]);

    // Calculate visible slides (showing 3 at a time)
    const getVisibleSlides = () => {
        const slides = [];
        for (let i = 0; i < 3; i++) {
            const index = (currentIndex + i) % sessionImages.length;
            slides.push({
                image: sessionImages[index],
                index: index
            });
        }
        return slides;
    };

    return (
        <section className="py-16 sm:py-24 bg-ink-50/60 border-y border-ink-100 overflow-hidden">
            <div className="container mx-auto px-4 text-center">
                <span className="eyebrow mb-3">Inside our classes</span>
                <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-ink-900 mb-3">
                    How we <span className="text-brand-600">teach</span>
                </h2>
                <p className="text-base sm:text-lg text-ink-600 max-w-2xl mx-auto mb-12">
                    Different ways to learn, all connected through the LMS.
                </p>

                <div
                    className="relative max-w-6xl mx-auto"
                    onMouseEnter={() => setIsAutoPlaying(false)}
                    onMouseLeave={() => setIsAutoPlaying(true)}
                >
                    {/* Navigation Buttons */}
                    <button
                        onClick={prevSlide}
                        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 bg-white hover:bg-brand-50 text-ink-800 p-3 rounded-full shadow-lift ring-1 ring-ink-100 transition-all focus:outline-none focus:ring-2 focus:ring-brand-500"
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>

                    <button
                        onClick={nextSlide}
                        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 bg-white hover:bg-brand-50 text-ink-800 p-3 rounded-full shadow-lift ring-1 ring-ink-100 transition-all focus:outline-none focus:ring-2 focus:ring-brand-500"
                        aria-label="Next slide"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>

                    {/* Carousel Container */}
                    <div className="flex gap-6 justify-center">
                        {getVisibleSlides().map((slide, i) => (
                            <div
                                key={`${slide.index}-${i}`}
                                className={`relative w-full md:w-1/3 aspect-[4/3] rounded-2xl overflow-hidden shadow-lift ring-1 ring-ink-100 transform transition-all duration-500 hover:scale-105 group ${i > 0 ? 'hidden md:block' : ''
                                    }`}
                            >
                                {slide.image.image ? (
                                    <Image
                                        src={slide.image.image}
                                        alt={slide.image.title}
                                        fill
                                        priority={i === 0}
                                        sizes="(max-width: 768px) 100vw, 33vw"
                                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br ${slide.image.gradient} p-6 text-white`}>
                                        <div aria-hidden="true" className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:32px_32px]" />
                                        <span className="edu-drift relative flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25" style={{ animationDuration: '6s' }}>
                                            <slide.image.icon className="h-10 w-10" aria-hidden="true" />
                                        </span>
                                        <p className="relative mt-5 font-display text-xl font-extrabold">{slide.image.title}</p>
                                        <p className="relative mt-1 text-sm text-white/80">{slide.image.text}</p>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>
                        ))}
                    </div>

                    {/* Dots Indicator */}
                    <div className="flex justify-center mt-8 gap-2">
                        {sessionImages.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${idx === currentIndex
                                    ? 'bg-brand-600 w-8'
                                    : 'bg-ink-200 hover:bg-brand-400'
                                    }`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
