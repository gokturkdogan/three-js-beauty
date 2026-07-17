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

const ScissorsScene = dynamic(() => import("@/components/hero/ScissorsScene"), {
  ssr: false,
});

const REASONS = [
  "Индивидуальный подход к каждому клиенту",
  "Премиальные материалы и стерильность",
  "Естественный, предсказуемый результат",
];

export default function WhyChooseMe() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const altContentRef = useRef<HTMLDivElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const introTargets = gsap.utils.toArray<HTMLElement>("[data-why-intro]");
      const altTargets = gsap.utils.toArray<HTMLElement>("[data-why-alt]");

      const applyProgress = (progress: number) => {
        const p = progress;
        const vh = window.innerHeight;
        heroState.scissors = p;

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

        if (videoWrapRef.current) {
          gsap.set(videoWrapRef.current, {
            y: (p - 0.5) * -40,
          });
        }
      };

      if (reduce) {
        gsap.set(introTargets, { opacity: 1, y: 0 });
        gsap.set(altTargets, { opacity: 1, y: 0 });
        gsap.set(altContentRef.current, { opacity: 1 });
        heroState.scissors = 0.5;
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
          heroState.scissors = 1;
        },
        onLeaveBack: () => {
          heroState.scissors = 0;
        },
      });

      applyProgress(sectionTrigger.progress);
    }, sectionRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const settle = window.setTimeout(refresh, 400);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(settle);
      ctx.revert();
      heroState.scissors = 0;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="why"
      className="relative h-[200vh] w-full"
      aria-label="Почему стоит выбрать меня"
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-x-clip bg-ink text-warm-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(60% 55% at 25% 30%, rgba(230,183,132,0.18), transparent 65%), radial-gradient(55% 55% at 82% 75%, rgba(184,137,145,0.18), transparent 62%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl shrink-0 px-6 pt-[clamp(4.5rem,11vh,6.5rem)] text-center lg:px-10">
          <div ref={contentRef}>
            <p data-why-intro className="eyebrow mb-4 text-accent-soft">
              Почему я
            </p>
            <h2
              data-why-intro
              className="display-heading text-balance text-[clamp(1.9rem,5vw,3.8rem)]"
            >
              Почему стоит выбрать меня
            </h2>

            <ul className="mt-6 flex flex-col items-center justify-center gap-2 text-sm text-warm-white/75 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:text-base">
              {REASONS.map((reason) => (
                <li
                  key={reason}
                  data-why-intro
                  className="flex items-center gap-2"
                >
                  <span
                    aria-hidden
                    className="inline-block h-1 w-1 rounded-full bg-accent"
                  />
                  {reason}
                </li>
              ))}
            </ul>
          </div>

          <div
            ref={altContentRef}
            className="absolute inset-x-6 top-[clamp(4.5rem,11vh,6.5rem)] mx-auto max-w-4xl opacity-0 lg:inset-x-10"
          >
            <p data-why-alt className="eyebrow mb-4 text-accent-soft">
              ВАШЕ СПОКОЙСТВИЕ
            </p>
            <h2
              data-why-alt
              className="display-heading text-balance text-[clamp(1.9rem,5vw,3.8rem)]"
            >
              Результат, который
              <br />
              гармоничен с вами
            </h2>
            <p
              data-why-alt
              className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-warm-white/70 sm:mt-8"
            >
              Индивидуальная консультация и премиальные материалы — для
              естественного, предсказуемого результата.
            </p>
          </div>
        </div>

        <div className="relative z-[1] min-h-0 flex-1 overflow-visible">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[18%]">
            <ScissorsScene />
          </div>

          <div className="relative z-10 flex h-full items-center justify-center px-6 pb-[clamp(1.5rem,5vh,3rem)]">
            <div
              ref={videoWrapRef}
              className="relative aspect-[9/16] h-[min(54svh,24rem)] overflow-hidden rounded-[1.75rem] border border-warm-white/15 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/5"
            >
              <video
                className="h-full w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
              >
                <source src="/videos/why-choose.mp4" type="video/mp4" />
              </video>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(24,20,20,0) 55%, rgba(24,20,20,0.35) 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
