"use client";

import { useEffect, useRef } from "react";

/**
 * A soft blue glow that follows the mouse across the site.
 *
 * It sits above the page but ignores clicks, and blends with "multiply", so on white
 * it reads as a light blue shade and on dark sections it barely shows. It is off on
 * touch screens and for visitors who ask for reduced motion. The position is written
 * straight to CSS variables on each animation frame, so React never re-renders.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty("--glow-x", `${x}px`);
      el.style.setProperty("--glow-y", `${y}px`);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = "1";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const onLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] opacity-0 transition-opacity duration-500"
      style={{
        mixBlendMode: "multiply",
        background:
          "radial-gradient(420px circle at var(--glow-x, -1000px) var(--glow-y, -1000px), rgba(59, 130, 246, 0.22), rgba(99, 102, 241, 0.10) 40%, transparent 70%)",
      }}
    />
  );
}
