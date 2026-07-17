"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type Pair = {
  title: string;
  before: string;
  after: string;
};

const PAIRS: Pair[] = [
  { title: "Объёмное наращивание", before: "/images/g1-before.svg", after: "/images/g1-after.svg" },
  { title: "Ламинирование бровей", before: "/images/g2-before.svg", after: "/images/g2-after.svg" },
  { title: "Перманент губ", before: "/images/g3-before.svg", after: "/images/g3-after.svg" },
  { title: "Голливудский объём", before: "/images/g1-before.svg", after: "/images/g1-after.svg" },
];

export default function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      // Only run the pinned horizontal scroll where there's overflow (desktop).
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const getDistance = () => track.scrollWidth - window.innerWidth + 96;

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        return () => {
          tween.kill();
        };
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative overflow-hidden bg-bg py-28 md:h-screen md:py-0"
      aria-label="Галерея работ"
    >
      <div className="flex h-full flex-col justify-center">
        <div className="mx-auto mb-12 w-full max-w-7xl px-6 md:mb-16 md:pt-24 lg:px-10">
          <p className="eyebrow mb-5">Наши работы</p>
          <h2 className="display-heading text-[clamp(2rem,4.5vw,3.6rem)] text-ink">
            Результаты, говорящие сами за себя
          </h2>
        </div>

        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto px-6 pb-6 md:overflow-visible md:px-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PAIRS.map((pair, i) => (
            <article
              key={i}
              className="group relative w-[80vw] shrink-0 sm:w-[60vw] md:w-[44vw] lg:w-[36vw]"
            >
              <div className="grid grid-cols-2 gap-3">
                <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src={pair.before}
                    alt={`${pair.title} — до`}
                    fill
                    loading="lazy"
                    sizes="40vw"
                    className="object-cover"
                  />
                  <figcaption className="absolute left-3 top-3 rounded-full bg-warm-white/85 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-muted backdrop-blur-sm">
                    До
                  </figcaption>
                </figure>
                <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                  <Image
                    src={pair.after}
                    alt={`${pair.title} — после`}
                    fill
                    loading="lazy"
                    sizes="40vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <figcaption className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-warm-white backdrop-blur-sm">
                    После
                  </figcaption>
                </figure>
              </div>
              <h3 className="mt-5 font-serif text-xl text-ink">{pair.title}</h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
