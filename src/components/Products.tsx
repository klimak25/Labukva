import { Link } from "react-router-dom";
import neon from "../assets/neon.jpg";
import lightbox from "../assets/lightbox.jpg";
import hero from "../assets/hero.jpg";
import workshop from "../assets/workshop.jpg";
import { menu } from "../sitemap";

const featured = [
  { title: "Световые буквы", text: "Лицевая, торцевая, контражур, день-ночь", img: hero, to: "/products/light-letters", span: "md:col-span-2 md:row-span-2" },
  { title: "Неоновая реклама", text: "Гибкий неон для интерьера и улицы", img: neon, to: "/portfolio/neon", span: "" },
  { title: "Стелы и световые короба", text: "Пилоны, лайтбоксы, панель-кронштейны", img: lightbox, to: "/steles-and-pylons", span: "" },
  { title: "Печать и интерьер", text: "Баннеры, таблички, стенды, полиграфия", img: workshop, to: "/large-format-printing", span: "md:col-span-2" },
];

export default function Products() {
  const products = menu[0].children ?? [];
  return (
    <section id="products" className="bg-zinc-900 py-24">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Продукция</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Всё для наружной рекламы</h2>
          </div>
          <Link to="/products" className="text-amber-400 hover:text-amber-300">
            Весь каталог →
          </Link>
        </div>

        <div className="mt-12 grid auto-rows-[260px] gap-5 md:grid-cols-3">
          {featured.map((f) => (
            <Link to={f.to} key={f.title} className={`group relative overflow-hidden rounded-3xl ${f.span}`}>
              <img src={f.img} alt={f.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 p-6">
                <h3 className="text-2xl font-bold text-white">{f.title}</h3>
                <p className="mt-1 text-sm text-zinc-300">{f.text}</p>
              </div>
              <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition group-hover:bg-amber-400 group-hover:text-zinc-950">
                ↗
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          {products.map((p) => (
            <Link
              key={p.path}
              to={p.path}
              className="rounded-full border border-white/10 bg-zinc-950 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-amber-400 hover:text-amber-300"
            >
              {p.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
