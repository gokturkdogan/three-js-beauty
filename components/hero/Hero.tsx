"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { heroState } from "@/lib/heroState";

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function mapRange(
  progress: number,
  start: number,
  end: number,
  min: number,
  max: number
) {
  if (end <= start) return progress >= start ? max : min;
  return min + clamp01((progress - start) / (end - start)) * (max - min);
}

// The WebGL scene is client-only — never render it on the server.
const LipsScene = dynamic(() => import("./LipsScene"), {
  ssr: false,
  loading: () => <SceneFallback />,
});

function SceneFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        aria-hidden
        className="h-48 w-48 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(157,31,56,0.3),transparent_70%)] blur-3xl"
      />
    </div>
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const animaticRef = useRef<HTMLDivElement>(null);

  /* ---- Pointer parallax → shared hero state ---- */
  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    heroState.pointerEnabled = finePointer && !prefersReducedMotion();
    if (!heroState.pointerEnabled) return;

    const onMove = (e: PointerEvent) => {
      heroState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      heroState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* ---- Entrance + natural scroll-driven hero choreography ---- */
  useEffect(() => {
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const animaticTargets = gsap.utils.toArray<HTMLElement>("[data-animatic]");

      if (reduce) {
        gsap.set(targets, { opacity: 1, y: 0 });
        gsap.set(veilRef.current, { opacity: 0.38 });
        gsap.set(animaticRef.current, { opacity: 0 });
        return;
      }

      gsap.set(targets, { opacity: 0, y: 30 });
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        stagger: 0.12,
        delay: 0.35,
        ease: "power3.out",
      });

      // Tall scroll track + sticky viewport — feels like real page scroll while
      // every layer stays locked to the same progress as the lips model.
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          const vh = window.innerHeight;
          heroState.scroll = p;

          gsap.set(contentRef.current, {
            y: -p * vh * 0.88,
            opacity: mapRange(p, 0.02, 0.68, 1, 0),
          });

          gsap.set(ctaRef.current, {
            y: p * vh * 0.2,
            opacity: mapRange(p, 0.04, 0.7, 1, 0),
          });

          gsap.set(scrollHintRef.current, {
            opacity: mapRange(p, 0, 0.07, 1, 0),
            y: mapRange(p, 0, 0.07, 0, 14),
          });

          gsap.set(veilRef.current, {
            opacity: mapRange(p, 0, 0.42, 0.38, 0),
          });

          gsap.set(canvasWrapRef.current, {
            scale: 1 + p * 0.06,
          });

          gsap.set(portalRef.current, {
            opacity: mapRange(p, 0.28, 0.62, 0, 1),
          });

          gsap.set(animaticRef.current, {
            opacity: mapRange(p, 0.36, 0.48, 0, 1),
          });

          animaticTargets.forEach((el, index) => {
            const local = mapRange(
              p,
              0.36 + index * 0.02,
              0.9 + index * 0.035,
              0,
              1
            );
            const scale = 0.22 + local * 0.78;
            const blur = 18 * (1 - local);

            gsap.set(el, {
              opacity: local,
              scale,
              filter: `blur(${blur}px)`,
            });
          });
        },
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      heroState.scroll = 0;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] w-full bg-bg"
      aria-label="Главный экран"
    >
      <div className="sticky top-0 h-[100dvh] min-h-[100svh] w-full overflow-hidden">
      {/* Flat on mobile — avoids a banded “ground” look; gradient on larger screens */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-bg md:hidden" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden md:block"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 35%, #fffdfc 0%, #f6f0ec 48%, #e8d5d8 120%)",
        }}
      />

      {/* Full-screen 3D scene — lips sit centred, behind the content */}
      <div ref={canvasWrapRef} className="absolute inset-0">
        <LipsScene />
      </div>

      {/* Soft veil — keeps the lips gently faded (and text readable) at rest,
          then clears on scroll so the model becomes vivid */}
      <div
        ref={veilRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[5] bg-bg opacity-[0.38]"
      />

      {/* Content — sits higher so the lips stay visible between the copy */}
      <div className="relative z-10 mx-auto flex h-full max-w-3xl flex-col items-center justify-start px-6 pt-[clamp(4.5rem,14vh,7.5rem)] text-center sm:pt-[clamp(5rem,16vh,8rem)]">
        <div ref={contentRef} className="flex flex-col items-center">
          <p data-reveal className="eyebrow mb-4 normal-case sm:mb-5">
            Карина Фельдбуш
          </p>

          <h1
            data-reveal
            className="display-heading text-balance text-[clamp(1.75rem,5.8vw,4.4rem)] text-ink"
          >
            Natural beauty expert &
            <br />
            ТРЕНЕР ОБУЧАЮЩИХ ПРОГРАММ
          </h1>

          <p
            data-reveal
            className="mt-4 max-w-md text-base leading-relaxed text-muted sm:mt-5 sm:text-lg"
          >
            10 лет опыта
            <br />
            Эксперт в перманентном макияже и наращивании ресниц
          </p>
        </div>
      </div>

      {/* CTAs — below the lips, slide down on scroll */}
      <div
        ref={ctaRef}
        className="absolute bottom-[clamp(5.5rem,14vh,7rem)] left-1/2 z-10 flex w-full max-w-md -translate-x-1/2 flex-col items-stretch gap-3 px-6 sm:bottom-[clamp(6.5rem,12vh,8rem)] sm:flex-row sm:items-center sm:justify-center sm:gap-4"
      >
        <a
          data-reveal
          href="#booking"
          className="group relative inline-flex w-full items-center justify-center rounded-full bg-ink px-8 py-4 text-sm font-medium tracking-wide text-warm-white transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 sm:w-auto"
        >
          Записаться
        </a>
        <a
          data-reveal
          href="#services"
          className="inline-flex w-full items-center justify-center rounded-full border border-line bg-warm-white/60 px-8 py-4 text-sm font-medium tracking-wide text-ink backdrop-blur-sm transition-colors duration-300 hover:border-accent hover:text-accent sm:w-auto"
        >
          Наши услуги
        </a>
      </div>

      {/* Minimal scroll indicator */}
      <div
        ref={scrollHintRef}
        data-reveal
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        aria-hidden
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-[0.65rem] uppercase tracking-[0.35em] text-muted">
            Scroll
          </span>
          <span className="relative flex h-10 w-[1px] overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollLine_2s_ease-in-out_infinite] bg-accent" />
          </span>
        </div>
      </div>

      {/* Dark "inside the mouth" portal — lives inside the sticky frame */}
      <div
        ref={portalRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 opacity-0"
        style={{
          background:
            "radial-gradient(65% 65% at 50% 45%, #1a0407 0%, #0a0203 55%, #000 100%)",
        }}
      />

      {/* Animatic beat — emerges from inside the mouth, then fades with scroll */}
      <div
        ref={animaticRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center px-6 text-center opacity-0"
      >
        <h2
          data-animatic
          className="display-heading max-w-2xl text-balance text-[clamp(1.45rem,4.2vw,3rem)] leading-[1.12] text-warm-white"
        >
          Моя задача — подчеркнуть вашу естественность.
          <br />
          Каждая встреча начинается с индивидуальной консультации.
        </h2>
        <p
          data-animatic
          className="mt-6 max-w-xl text-base leading-relaxed text-warm-white/75 sm:mt-8 sm:text-lg"
        >
          Использую только материалы высокого качества и современные техники,
          для создания предсказуемого и воздушного результата
        </p>
      </div>
      </div>
    </section>
  );
}
