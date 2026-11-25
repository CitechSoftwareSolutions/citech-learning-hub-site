import {
  Atom,
  BookOpen,
  Calculator,
  Globe2,
  GraduationCap,
  Lightbulb,
  NotebookPen,
  Pencil,
  Ruler,
  type LucideIcon,
} from "lucide-react";

type Placement = {
  icon: LucideIcon;
  /** Position and size as Tailwind classes */
  className: string;
  /** Seconds before this icon starts drifting, so they never move in step */
  delay: number;
  /** Seconds for one full drift */
  duration: number;
};

const PLACEMENTS: Placement[] = [
  { icon: GraduationCap, className: "left-[6%] top-[14%] h-10 w-10", delay: 0, duration: 7 },
  { icon: BookOpen, className: "left-[18%] bottom-[12%] h-9 w-9", delay: 1.2, duration: 8 },
  { icon: Lightbulb, className: "left-[44%] top-[6%] h-8 w-8", delay: 2.1, duration: 6.5 },
  { icon: Pencil, className: "right-[30%] bottom-[8%] h-7 w-7", delay: 0.6, duration: 7.5 },
  { icon: Globe2, className: "right-[8%] top-[10%] h-10 w-10", delay: 1.8, duration: 9 },
  { icon: Atom, className: "right-[4%] bottom-[22%] h-8 w-8", delay: 2.8, duration: 8.5 },
  { icon: Calculator, className: "left-[34%] bottom-[30%] h-7 w-7", delay: 3.4, duration: 7 },
  { icon: NotebookPen, className: "right-[20%] top-[38%] h-7 w-7", delay: 0.9, duration: 8 },
  { icon: Ruler, className: "left-[4%] top-[55%] h-7 w-7", delay: 2.5, duration: 9.5 },
];

/**
 * Decorative education symbols (books, caps, lightbulbs, pencils…) that drift
 * slowly behind a section. Purely visual: hidden from assistive tech, and
 * motion stops for visitors who prefer reduced motion.
 *
 * `tone="light"` is for white sections, `tone="dark"` for navy bands.
 */
export function EducationBackdrop({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const colour = tone === "dark" ? "text-white/[0.09]" : "text-brand-600/[0.10]";
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}>
      {PLACEMENTS.map(({ icon: Icon, className: pos, delay, duration }, i) => (
        <Icon
          key={i}
          strokeWidth={1.5}
          className={`edu-drift absolute ${pos} ${colour}`}
          style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
        />
      ))}
    </div>
  );
}
