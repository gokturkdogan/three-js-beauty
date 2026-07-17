import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

type Member = {
  name: string;
  specialty: string;
  experience: string;
  image: string;
};

const TEAM: Member[] = [
  { name: "Анна Соколова", specialty: "Lash-эксперт", experience: "10 лет опыта", image: "/images/team1.svg" },
  { name: "Мария Волкова", specialty: "Мастер бровист", experience: "8 лет опыта", image: "/images/team2.svg" },
  { name: "Елена Морозова", specialty: "Перманентный макияж", experience: "12 лет опыта", image: "/images/team3.svg" },
  { name: "София Белова", specialty: "Стилист-колорист", experience: "7 лет опыта", image: "/images/team4.svg" },
];

export default function Team() {
  return (
    <section id="team" className="relative bg-warm-white py-28 lg:py-40">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal stagger className="mb-16 max-w-2xl">
          <p data-stagger className="eyebrow mb-5">
            Наши мастера
          </p>
          <h2
            data-stagger
            className="display-heading text-[clamp(2rem,4.5vw,3.6rem)] text-ink"
          >
            Команда, которой доверяют
          </h2>
        </Reveal>

        <Reveal
          stagger
          className="grid grid-cols-2 gap-5 lg:grid-cols-4"
        >
          {TEAM.map((m) => (
            <article key={m.name} data-stagger className="group">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl">
                <Image
                  src={m.image}
                  alt={m.name}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </div>
              <h3 className="mt-5 font-serif text-xl text-ink">{m.name}</h3>
              <p className="mt-1 text-sm text-accent">{m.specialty}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-muted">
                {m.experience}
              </p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
