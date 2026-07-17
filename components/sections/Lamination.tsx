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

const LaminationScene = dynamic(
  () => import("@/components/hero/LaminationScene"),
  { ssr: false }
);

export default function Lamination() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const altContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const introTargets = gsap.utils.toArray<HTMLElement>(
        "[data-lamination-intro]"
      );
      const altTargets = gsap.utils.toArray<HTMLElement>(
        "[data-lamination-alt]"
      );

      const applyProgress = (progress: number) => {
        const p = progress;
        const vh = window.innerHeight;
        heroState.lamination = p;

        gsap.set(contentRef.current, {
          y: -p * vh * 0.62,
          opacity: mapRange(p, 0.02, 0.5, 1, 0),
        });

        gsap.set(altContentRef.current, {
          opacity: mapRange(p, 0.42, 0.52, 0, 1),
        });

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
        heroState.lamination = 0.5;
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

      const sectionTrigger = ScrollTrigger.create({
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
          heroState.lamination = 1;
        },
        onLeaveBack: () => {
          heroState.lamination = 0;
        },
      });

      const spinTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          heroState.laminationSpin = self.progress;
        },
        onRefresh: (self) => {
          heroState.laminationSpin = self.progress;
        },
      });

      applyProgress(sectionTrigger.progress);
      heroState.laminationSpin = spinTrigger.progress;
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const settle = window.setTimeout(refresh, 400);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(settle);
      ctx.revert();
      heroState.lamination = 0;
      heroState.laminationSpin = 0;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="lamination"
      className="relative h-[200vh] w-full"
      aria-label="Ламинирование"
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
            <p
              data-lamination-intro
              className="eyebrow mb-5 text-accent-soft sm:mb-6"
            >
              ЛАМИНИРОВАНИЕ
            </p>
            <h2
              data-lamination-intro
              className="display-heading text-balance text-[clamp(2rem,5vw,4rem)]"
            >
              Выравнивание и питание
              <br />
              ресниц и бровей
            </h2>
            <p
              data-lamination-intro
              className="mt-6 max-w-md text-base leading-relaxed text-warm-white/70 sm:mt-8"
            >
              Выразительный изгиб и уход в одной процедуре.
            </p>
          </div>

          <div
            ref={altContentRef}
            className="absolute inset-x-6 top-[clamp(5rem,13vh,7rem)] mx-auto max-w-lg opacity-0 lg:inset-x-10"
          >
            <p
              data-lamination-alt
              className="eyebrow mb-5 text-accent-soft sm:mb-6"
            >
              ИСКУССТВО УХОДА
            </p>
            <h2
              data-lamination-alt
              className="display-heading text-balance text-[clamp(2rem,5vw,4rem)]"
            >
              Идеальный изгиб
              <br />и стойкий эффект
            </h2>
            <p
              data-lamination-alt
              className="mt-6 max-w-md text-base leading-relaxed text-warm-white/70 sm:mt-8"
            >
              Премиальные составы и деликатная техника — для естественной формы
              и здорового блеска ресниц и бровей.
            </p>
          </div>
        </div>

        <div className="relative z-[1] mt-auto w-full shrink-0 overflow-visible px-2 pb-[clamp(1.5rem,5vh,2.5rem)] pt-[clamp(1.5rem,5vh,2.5rem)]">
          <div className="relative mx-auto h-[clamp(15rem,42vh,24rem)] w-full max-w-4xl overflow-visible sm:h-[clamp(17rem,44vh,26rem)]">
            <LaminationScene />
          </div>
        </div>
      </div>
    </section>
  );
}
