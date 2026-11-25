import { StaticImageData } from 'next/image';

export interface Testimonial {
    id: string;
    name: string;
    role: string;
    content: string;
    image?: string | StaticImageData;
    rating: number;
}

// SAMPLE DATA: replace with real learner feedback (with their permission) before going live.
export const testimonials: Testimonial[] = [
    {
        id: '1',
        name: 'Nimal R.',
        role: 'Certification course learner',
        content: `The course was well structured from the first week. The recordings and practice questions in the LMS meant I could revise at my own pace, and the mock exam showed me exactly where I needed to improve.`,
        rating: 5,
    },
    {
        id: '2',
        name: 'Sarah K.',
        role: 'Online group learner',
        content: `I joined the online group classes while working full time. Being able to watch sessions later and download the materials made it possible to keep up. The tutors were always happy to help.`,
        rating: 5,
    },
    {
        id: '3',
        name: 'Ayesha M.',
        role: 'Workshop participant',
        content: `The workshop was practical and focused. We practised in small groups with plenty of feedback, and I left with a clear plan for my next steps.`,
        rating: 5,
    },
    {
        id: '4',
        name: 'Kevin D.',
        role: 'Mock exam candidate',
        content: `The mock exam felt very close to the real thing. The detailed review afterwards helped me fix my weak areas before exam day.`,
        rating: 5,
    },
    {
        id: '5',
        name: 'Priya S.',
        role: 'Individual programme learner',
        content: `One-to-one sessions kept me accountable and the progress tracking in the portal was motivating. I would recommend CITECH Academy to anyone who wants structured support.`,
        rating: 5,
    },
    {
        id: '6',
        name: 'Tharindu W.',
        role: 'Physical class learner',
        content: `Friendly educators, clear explanations and a great learning environment. Everything I needed was in one place.`,
        rating: 4,
    },
];
