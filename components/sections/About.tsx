import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

const STATS = [
  { value: "12", label: "лет опыта" },
  { value: "8", label: "мастеров" },
  { value: "15k+", label: "довольных клиентов" },
];

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-warm-white py-28 lg:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem]">
            <Image
              src="/images/about.svg"
              alt="Интерьер студии LUMIÈRE"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          {/* Floating accent card */}
          <div className="absolute -bottom-8 -right-4 hidden rounded-2xl border border-line bg-bg/90 px-8 py-6 backdrop-blur-sm sm:block lg:-right-10">
            <p className="font-serif text-3xl text-accent">100%</p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-muted">
              премиум материалы
            </p>
          </div>
        </Reveal>

        <Reveal stagger>
          <p data-stagger className="eyebrow mb-6">
            О студии
          </p>
          <h2
            data-stagger
            className="display-heading text-[clamp(2rem,4.5vw,3.6rem)] text-ink"
          >
            Пространство, созданное
            <br />
            для вашего вдохновения
          </h2>
          <p
            data-stagger
            className="mt-8 max-w-xl text-base leading-relaxed text-muted"
          >
            LUMIÈRE — это не просто студия красоты, а тихая гавань посреди города.
            Мы соединяем эстетику, безупречный сервис и внимание к деталям, чтобы
            каждый визит становился ритуалом заботы о себе.
          </p>
          <p
            data-stagger
            className="mt-4 max-w-xl text-base leading-relaxed text-muted"
          >
            Наши мастера работают только с премиальными материалами и постоянно
            совершенствуют своё искусство, следуя мировым бьюти-трендам.
          </p>

          <div
            data-stagger
            className="mt-12 grid grid-cols-3 gap-6 border-t border-line pt-8"
          >
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-serif text-3xl text-ink lg:text-4xl">
                  {s.value}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.2em] text-muted">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
