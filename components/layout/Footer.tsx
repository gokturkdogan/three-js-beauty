export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-warm-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-serif text-2xl tracking-[0.2em] text-ink">
              LUMIÈRE
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Премиальная студия красоты. Искусство вашей естественной красоты.
            </p>
          </div>

          <div>
            <h4 className="eyebrow mb-5">Адрес</h4>
            <p className="text-sm leading-relaxed text-muted">
              Москва, ул. Тверская, 12
              <br />
              БЦ «Аврора», 3 этаж
            </p>
          </div>

          <div>
            <h4 className="eyebrow mb-5">Часы работы</h4>
            <p className="text-sm leading-relaxed text-muted">
              Пн — Пт: 09:00 — 21:00
              <br />
              Сб — Вс: 10:00 — 20:00
            </p>
          </div>

          <div>
            <h4 className="eyebrow mb-5">Социальные сети</h4>
            <ul className="space-y-3 text-sm text-muted">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-accent"
                >
                  Telegram
                </a>
              </li>
              <li>
                <a
                  href="tel:+74951234567"
                  className="transition-colors hover:text-accent"
                >
                  +7 (495) 123-45-67
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {year} LUMIÈRE Beauty Studio. Все права защищены.</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-accent">
              Политика конфиденциальности
            </a>
            <a href="#" className="transition-colors hover:text-accent">
              Публичная оферта
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
