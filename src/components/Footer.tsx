import { Link } from "react-router-dom";
import { footerLinks, menu, sisters } from "../sitemap";
import { telHref, useNavLabel, useSite } from "../cms/store";

export default function Footer() {
  const { contacts } = useSite();
  const label = useNavLabel();
  const products = menu[0].children ?? [];
  return (
    <footer className="border-t border-white/10 bg-zinc-950 pt-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="text-2xl font-black text-white">
            La<span className="text-amber-400">Bukva</span>
          </Link>
          <p className="mt-3 text-sm text-zinc-500">
            Производство рекламных конструкций и объёмных световых букв с 2013
            года.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {["Telegram", "Max", "WhatsApp"].map((s) => (
              <a
                key={s}
                href={telHref(contacts.phone)}
                className="rounded-full border border-white/10 px-4 py-2 text-xs text-zinc-300 transition hover:border-amber-400 hover:text-amber-400"
              >
                {s}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-white">Продукция</h4>
          <ul className="space-y-2 text-sm">
            {products.map((p) => (
              <li key={p.path}>
                <Link
                  to={p.path}
                  className="text-zinc-400 transition hover:text-amber-400"
                >
                  {label(p.path, p.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-white">Компания</h4>
          <ul className="space-y-2 text-sm">
            {[
              ...(menu[1].children ?? []),
              menu[2],
              menu[3],
              menu[4],
              ...footerLinks,
            ].map((p) => (
              <li key={p.path}>
                <Link
                  to={p.path}
                  className="text-zinc-400 transition hover:text-amber-400"
                >
                  {label(p.path, p.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 text-zinc-300">
          <h4 className="mb-4 font-bold text-white">Контакты</h4>
          <a
            href={telHref(contacts.phone)}
            className="block text-xl font-bold text-amber-400"
          >
            {contacts.phone}
          </a>
          <a
            href={`mailto:${contacts.email}`}
            className="block hover:text-amber-400"
          >
            {contacts.email}
          </a>
          <p className="text-sm text-zinc-400">{contacts.address}</p>
          <h4 className="!mt-8 mb-2 font-bold text-white">Наши проекты</h4>
          {sisters.map((b) => (
            <a
              key={b.name}
              href={b.url}
              target="_blank"
              rel="noreferrer"
              className="block text-sm text-zinc-400 hover:text-amber-400"
            >
              <b className="text-white">{b.name}</b> · {b.site}
            </a>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-7xl border-t border-white/5 px-5 py-6 text-xs leading-relaxed text-zinc-600">
        © 2026 LaBukva. Вся представленная информация о технических
        характеристиках, наличии и стоимости товаров носит информационный
        характер и не является публичной офертой согласно ст. 437(2) ГК РФ.
      </div>
    </footer>
  );
}
