import { StaticImageData } from 'next/image';

export interface StaffMember {
    id: string;
    name: string;
    role: string;
    working: string;
    qualification: string;
    bio: string;
    /** A photo, or a Tailwind gradient class (starting with "bg-") that shows the initials instead */
    image?: string | StaticImageData;
    email?: string;
    linkedin?: string;
}

// SAMPLE DATA: replace with the institute's real educators before going live.
export const staff: StaffMember[] = [
    {
        id: "lead-instructor",
        name: "Alex Perera",
        role: "Lead Instructor",
        working: "Head of Academic Programmes, CITECH Learning Hub",
        qualification: "BSc (Hons), MEd",
        bio: "Alex designs and leads our core programmes, with a focus on clear learning outcomes, active practice and steady feedback. Over the years Alex has helped hundreds of learners prepare for exams and build lasting skills.",
        image: "bg-gradient-to-br from-brand-500 to-brand-800",
        email: "info@citechlearninghub.com",
    },
    {
        id: "course-coordinator",
        name: "Jordan Silva",
        role: "Course Coordinator & Tutor",
        working: "Learning Support, CITECH Learning Hub",
        qualification: "BA, PGDip (Education)",
        bio: "Jordan coordinates our workshops and runs small-group tutorials. Jordan's goal is to make sure every learner knows what to focus on next and has the support to get there.",
        image: "bg-gradient-to-br from-accent-500 to-brand-700",
        email: "info@citechlearninghub.com",
    },
];
