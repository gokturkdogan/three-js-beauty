import Reveal from "@/components/ui/Reveal";

export default function Booking() {
  return (
    <section
      id="booking"
      className="relative overflow-hidden bg-ink py-28 text-warm-white lg:py-40"
    >
      {/* Warm glow accents */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(50% 60% at 20% 10%, rgba(184,137,145,0.35), transparent 60%), radial-gradient(50% 60% at 85% 90%, rgba(232,213,216,0.22), transparent 60%)",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-6 text-center lg:px-10">
        <Reveal stagger>
          <p data-stagger className="eyebrow mb-6 text-accent-soft">
            Запись
          </p>
          <h2
            data-stagger
            className="display-heading text-balance text-[clamp(2.4rem,6vw,5rem)]"
          >
            Подарите себе
            <br />
            момент красоты
          </h2>
          <p
            data-stagger
            className="mx-auto mt-8 max-w-xl text-balance text-base leading-relaxed text-warm-white/70 sm:text-lg"
          >
            Забронируйте визит онлайн за пару минут — мы подберём удобное время и
            лучшего мастера именно для вас.
          </p>

          <div
            data-stagger
            className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <a
              href="tel:+74951234567"
              className="inline-flex items-center justify-center rounded-full bg-warm-white px-9 py-4 text-sm font-medium tracking-wide text-ink transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
            >
              Записаться онлайн
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-warm-white/25 px-9 py-4 text-sm font-medium tracking-wide text-warm-white transition-colors duration-300 hover:border-accent-soft hover:text-accent-soft"
            >
              Instagram
            </a>
          </div>

          <div
            data-stagger
            className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 border-t border-warm-white/15 pt-10 text-sm sm:grid-cols-3"
          >
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-warm-white/50">
                Телефон
              </p>
              <a
                href="tel:+74951234567"
                className="mt-2 block text-warm-white transition-colors hover:text-accent-soft"
              >
                +7 (495) 123-45-67
              </a>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-warm-white/50">
                Адрес
              </p>
              <p className="mt-2 text-warm-white">Москва, Тверская, 12</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-warm-white/50">
                Часы
              </p>
              <p className="mt-2 text-warm-white">Ежедневно 09:00 — 21:00</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
