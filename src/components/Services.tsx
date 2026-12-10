import { Link } from "react-router-dom";
import { services, steps, why } from "../data";

export default function Services() {
  return (
    <>
      <section id="services" className="bg-zinc-950 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Ключевые услуги</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">От макета до монтажа</h2>
            <p className="mt-4 text-zinc-400">
              Уникальные решения для вашей рекламы — профессиональные услуги в сфере наружной рекламы.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <Link
                to={s.to}
                key={s.title}
                className="group block rounded-3xl border border-white/10 bg-gradient-to-b from-zinc-900 to-zinc-950 p-7 transition hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-[0_10px_50px_-10px_rgba(251,191,36,.3)]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-2xl">{s.icon}</div>
                <h3 className="mt-5 text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-zinc-400">{s.text}</p>
                <span className="mt-4 inline-block text-sm font-semibold text-amber-400">Подробнее →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-900 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Как мы работаем</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Четыре шага до вывески</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="relative rounded-3xl border border-white/10 bg-zinc-950 p-7">
                <div className="text-5xl font-black text-amber-400 [text-shadow:0_0_25px_rgba(251,191,36,.5)]">{s.n}</div>
                <h3 className="mt-4 text-xl font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-zinc-400">{s.text}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-24 text-3xl font-black text-white sm:text-4xl">Почему выбирают LaBukva</h3>
          <p className="mt-3 max-w-2xl text-zinc-400">
            Клиенты ценят высокий уровень качества и индивидуальный подход к каждому проекту.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((w) => (
              <div key={w.title} className="border-l-2 border-amber-400 pl-5">
                <h4 className="text-lg font-bold text-white">{w.title}</h4>
                <p className="mt-2 text-sm text-zinc-400">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
