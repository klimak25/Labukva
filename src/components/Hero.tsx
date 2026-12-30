import { Link } from "react-router-dom";
import hero from "../assets/hero.jpg";
import { useSite } from "../cms/store";

export default function Hero() {
  const { hero: heroText, stats } = useSite();
  return (
    <section
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden"
    >
      <img
        src={heroText.image || hero}
        alt="Объёмные световые буквы на фасаде"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-zinc-950/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-32">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-sm text-amber-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
          {heroText.badge}
        </span>
        <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          {heroText.title}{" "}
          <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">
            {heroText.accent}
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-zinc-300">
          {heroText.subtitle}
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link
            to="/contact"
            className="rounded-full bg-amber-400 px-8 py-4 font-bold text-zinc-950 shadow-[0_0_35px_rgba(251,191,36,.5)] transition hover:scale-105 hover:bg-amber-300"
          >
            {heroText.primaryCta}
          </Link>
          <Link
            to="/designer"
            className="rounded-full border border-white/20 px-8 py-4 font-semibold text-white backdrop-blur transition hover:border-amber-400 hover:text-amber-300"
          >
            {heroText.secondaryCta}
          </Link>
        </div>

        <dl className="mt-20 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-3xl font-black text-white sm:text-4xl">
                {s.value}
              </dt>
              <dd className="mt-1 text-sm text-zinc-400">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
