import { Link } from "react-router-dom";
import workshop from "../assets/workshop.jpg";
import neon from "../assets/neon.jpg";
import lightbox from "../assets/lightbox.jpg";
import hero from "../assets/hero.jpg";

const works = [
  { img: hero, title: "Фасадная вывеска", tag: "Световые буквы" },
  { img: neon, title: "Неон для кафе", tag: "Неон" },
  { img: lightbox, title: "Стела для АЗС", tag: "Стелы и пилоны" },
  { img: workshop, title: "Производство", tag: "Цех 200 м²" },
];

export default function About() {
  return (
    <>
      <section id="portfolio" className="bg-zinc-950 py-24">
        <div className="mx-auto max-w-7xl px-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Портфолио</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Наши работы</h2>
            <Link to="/portfolio" className="text-amber-400 hover:text-amber-300">Всё портфолио →</Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {works.map((w) => (
              <figure key={w.title} className="group relative aspect-[3/4] overflow-hidden rounded-3xl">
                <img src={w.img} alt={w.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <figcaption className="absolute bottom-0 p-5">
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-zinc-950">{w.tag}</span>
                  <div className="mt-2 text-lg font-bold text-white">{w.title}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="bg-zinc-900 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2">
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-amber-400/20 blur-3xl" />
            <img src={workshop} alt="Производственный цех LaBukva" className="relative aspect-[4/3] w-full rounded-3xl object-cover" />
            <div className="absolute -bottom-6 right-6 rounded-2xl bg-amber-400 px-6 py-4 text-zinc-950 shadow-xl">
              <div className="text-3xl font-black">98.7%</div>
              <div className="text-sm font-medium">довольных клиентов</div>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">О нас</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">РПК «ЛаБуква»</h2>
            <p className="mt-6 leading-relaxed text-zinc-400">
              С 2013 года занимаемся производством рекламных конструкций, печатью рекламных баннеров и изготовлением малых
              элементов наружной рекламы. Компания обладает полным набором оборудования для нужд производства.
            </p>
            <p className="mt-4 leading-relaxed text-zinc-400">
              Цех площадью 200 м² позволяет обслуживать до 15 предприятий сферы ритейла в сутки. В компании более 20
              штатных и внештатных сотрудников со средним опытом работы в индустрии более 5 лет.
            </p>
            <Link to="/about" className="mt-6 inline-block rounded-full border border-amber-400 px-6 py-3 font-semibold text-amber-400 transition hover:bg-amber-400 hover:text-zinc-950">Узнать больше</Link>
            <ul className="mt-6 space-y-3 text-zinc-300">
              {["Нержавеющая сталь, оргстекло, акрил, ПВХ", "Собственное производство полного цикла", "Монтаж, доставка и гарантия"].map((i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-amber-400">✓</span>
                  {i}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
