"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Vertical travel distance in px. */
  y?: number;
  delay?: number;
  /** If true, stagger direct children marked with [data-stagger]. */
  stagger?: boolean;
  id?: string;
  ariaLabel?: string;
};

/**
 * Fades + lifts its content into view as it enters the viewport. When
 * `stagger` is set, children carrying `data-stagger` animate in sequence.
 * Fully cleaned up via gsap.context and honours reduced-motion.
 */
export default function Reveal({
  children,
  className,
  y = 40,
  delay = 0,
  stagger = false,
  id,
  ariaLabel,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const items = stagger
        ? gsap.utils.toArray<HTMLElement>("[data-stagger]", el)
        : [el];

      if (prefersReducedMotion()) {
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(items, { opacity: 0, y });
      gsap.to(items, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        delay,
        ease: "power3.out",
        stagger: stagger ? 0.12 : 0,
        scrollTrigger: {
          trigger: el,
          start: "top 82%",
          once: true,
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [y, delay, stagger]);

  return (
    <div ref={ref} className={className} id={id} aria-label={ariaLabel}>
      {children}
    </div>
  );
}
