"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Central GSAP setup. Register plugins exactly once and expose shared
 * instances so every component animates against the same timeline/context.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);

  // A calmer default easing across the whole site.
  gsap.defaults({ ease: "power3.out", duration: 1 });
}

/** Whether the user asked the OS to minimise motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger };
