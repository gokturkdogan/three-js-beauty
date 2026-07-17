import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

type Service = {
  title: string;
  description: string;
  image: string;
  index: string;
};

const SERVICES: Service[] = [
  {
    index: "01",
    title: "Наращивание ресниц",
    description:
      "Классика, объёмы и голливудский эффект. Индивидуальный изгиб под форму вашего взгляда.",
    image: "/images/s1.svg",
  },
  {
    index: "02",
    title: "Оформление бровей",
    description:
      "Архитектура, коррекция и окрашивание. Идеальная форма, подчёркивающая черты лица.",
    image: "/images/s2.svg",
  },
  {
    index: "03",
    title: "Ламинирование",
    description:
      "Долговременная укладка ресниц и бровей с уходовым составом и стойким результатом.",
    image: "/images/s3.svg",
  },
  {
    index: "04",
    title: "Перманентный макияж",
    description:
      "Деликатные техники бровей, губ и век. Естественный результат без ежедневного макияжа.",
    image: "/images/s4.svg",
  },
  {
    index: "05",
    title: "Услуги для волос",
    description:
      "Стрижки, уход и стайлинг от ведущих мастеров студии в атмосфере спокойствия.",
    image: "/images/s5.svg",
  },
];

export default function Services() {
  return (
    <section id="services" className="relative bg-bg py-28 lg:py-40">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal stagger className="mb-16 max-w-2xl">
          <p data-stagger className="eyebrow mb-5">
            Наши услуги
          </p>
          <h2
            data-stagger
            className="display-heading text-[clamp(2rem,4.5vw,3.6rem)] text-ink"
          >
            Забота о красоте в каждой детали
          </h2>
          <p data-stagger className="mt-6 text-base leading-relaxed text-muted">
            Полный спектр премиальных бьюти-процедур, выполненных с вниманием к
            вашей индивидуальности и комфорту.
          </p>
        </Reveal>

        <Reveal
          stagger
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SERVICES.map((s, i) => (
            <article
              key={s.index}
              data-stagger
              className={`group relative overflow-hidden rounded-3xl border border-line bg-warm-white ${
                i === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""
              }`}
            >
              <div
                className={`relative w-full overflow-hidden ${
                  i === 0 ? "aspect-[4/5] lg:aspect-[3/4]" : "aspect-[5/4]"
                }`}
              >
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>

              <div className="flex items-start justify-between gap-4 p-7">
                <div>
                  <h3 className="font-serif text-2xl text-ink">{s.title}</h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
                    {s.description}
                  </p>
                </div>
                <span className="shrink-0 font-serif text-sm text-accent">
                  {s.index}
                </span>
              </div>

              <span className="pointer-events-none absolute bottom-7 right-7 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full bg-ink text-warm-white opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M4 12L12 4M12 4H5M12 4V11"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
