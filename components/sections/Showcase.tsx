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

const EyelashScene = dynamic(() => import("@/components/hero/EyelashScene"), {
  ssr: false,
});

export default function Showcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const altContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const introTargets = gsap.utils.toArray<HTMLElement>(
        "[data-showcase-intro]"
      );
      const altTargets = gsap.utils.toArray<HTMLElement>("[data-showcase-alt]");

      const applyProgress = (progress: number) => {
        const p = progress;
        const vh = window.innerHeight;
        heroState.showcase = p;

        gsap.set(contentRef.current, {
          y: -p * vh * 0.62,
          opacity: mapRange(p, 0.02, 0.5, 1, 0),
        });

        gsap.set(altContentRef.current, {
          opacity: mapRange(p, 0.42, 0.52, 0, 1),
        });

        // Second copy slides up from below, tracking the scroll speed 1:1.
        altTargets.forEach((el, index) => {
          const local = mapRange(
            p,
            0.42 + index * 0.03,
            0.82 + index * 0.03,
            0,
            1
          );

          gsap.set(el, {
            opacity: local,
            y: (1 - local) * vh * 0.32,
          });
        });
      };

      if (reduce) {
        gsap.set(introTargets, { opacity: 1, y: 0 });
        gsap.set(altTargets, { opacity: 1, y: 0 });
        gsap.set(altContentRef.current, { opacity: 1 });
        heroState.showcase = 0.5;
        return;
      }

      gsap.set(introTargets, { opacity: 0, y: 30 });
      gsap.set(altContentRef.current, { opacity: 0 });
      gsap.set(altTargets, { opacity: 0, y: 120 });

      gsap.to(introTargets, {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: sectionRef.current, start: "top 85%" },
      });

      const showcaseTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
        onEnter: (self) => applyProgress(self.progress),
        onEnterBack: (self) => applyProgress(self.progress),
        onLeave: () => {
          heroState.showcase = 1;
        },
        onLeaveBack: () => {
          heroState.showcase = 0;
        },
      });

      // Spin spans the whole entry→exit pass so the lash keeps rotating with
      // the scroll even as the section drifts up out of view.
      const spinTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          heroState.showcaseSpin = self.progress;
        },
        onRefresh: (self) => {
          heroState.showcaseSpin = self.progress;
        },
      });

      applyProgress(showcaseTrigger.progress);
      heroState.showcaseSpin = spinTrigger.progress;
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const settle = window.setTimeout(refresh, 400);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(settle);
      ctx.revert();
      heroState.showcase = 0;
      heroState.showcaseSpin = 0;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] w-full"
      aria-label="Мастерство"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-x-clip bg-ink text-warm-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(55% 60% at 30% 45%, rgba(184,137,145,0.25), transparent 65%), radial-gradient(50% 50% at 85% 70%, rgba(232,213,216,0.14), transparent 60%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl shrink-0 px-6 pt-[clamp(5rem,13vh,7rem)] lg:px-10">
          <div ref={contentRef} className="max-w-lg">
            <p data-showcase-intro className="eyebrow mb-5 text-accent-soft sm:mb-6">
              Мастерство
            </p>
            <h2
              data-showcase-intro
              className="display-heading text-balance text-[clamp(2rem,5vw,4rem)]"
            >
              Каждая деталь —
              <br />
              произведение искусства
            </h2>
            <p
              data-showcase-intro
              className="mt-6 max-w-md text-base leading-relaxed text-warm-white/70 sm:mt-8"
            >
              Нежное наращивание с индивидуальным подбором изгиба и длины —
              естественный объём без перегруза.
            </p>
          </div>

          <div
            ref={altContentRef}
            className="absolute inset-x-6 top-[clamp(5rem,13vh,7rem)] mx-auto max-w-lg opacity-0 lg:inset-x-10"
          >
            <p data-showcase-alt className="eyebrow mb-5 text-accent-soft sm:mb-6">
              ИСКУССТВО ВЗГЛЯДА
            </p>
            <h2
              data-showcase-alt
              className="display-heading text-balance text-[clamp(2rem,5vw,4rem)]"
            >
              Точность
              <br />в каждой реснице
            </h2>
            <p
              data-showcase-alt
              className="mt-6 max-w-md text-base leading-relaxed text-warm-white/70 sm:mt-8"
            >
              Классика, объём и голливудский эффект — с вниманием к каждому
              изгибу и форме вашего взгляда.
            </p>
          </div>
        </div>

        <div className="relative z-[1] mt-auto w-full shrink-0 overflow-visible px-2 pb-[clamp(1.5rem,5vh,2.5rem)] pt-[clamp(1.5rem,5vh,2.5rem)]">
          <div className="relative mx-auto h-[clamp(15rem,42vh,24rem)] w-full max-w-4xl overflow-visible sm:h-[clamp(17rem,44vh,26rem)]">
            <EyelashScene />
          </div>
        </div>
      </div>
    </section>
  );
}
