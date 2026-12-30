import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import OrderForm from "../components/OrderForm";
import { images, menu, findNode } from "../sitemap";
import { usePage } from "../cms/store";

const catImg: Record<string, number> = {
  "Неоновая реклама": 2,
  "Световые короба": 3,
  "Световые буквы": 0,
};

export default function Portfolio({ path }: { path: string }) {
  const node = findNode(path);
  const rootPage = usePage("/portfolio");
  const headerPage = usePage(path);
  const cats = useMemo(
    () =>
      (rootPage?.blocks ?? [])
        .filter((b) => b[0] === "btn")
        .map((b) => b[1] as string),
    [rootPage],
  );
  const sub = menu[2].children ?? [];
  const initial = path === "/portfolio" ? "Все" : (node?.label ?? "Все");
  const [active, setActive] = useState(initial);

  const items = useMemo(
    () =>
      cats.flatMap((c, ci) =>
        [0, 1].map((k) => ({
          cat: c,
          title: `${c} — проект ${k + 1}`,
          img: images[catImg[c] ?? (ci + k) % 4],
        })),
      ),
    [cats],
  );
  const shown =
    active === "Все" ? items : items.filter((i) => i.cat === active);

  return (
    <>
      <PageHero
        title={
          headerPage?.h1 ||
          (path === "/portfolio" ? "Наши работы" : `Портфолио: ${node?.label}`)
        }
        path={path}
        image={headerPage?.image || images[0]}
        lead={
          headerPage?.lead ||
          "Реализованные проекты LaBukva: вывески, неон, короба, интерьеры и брендирование."
        }
      />
      <section className="bg-zinc-950 py-14">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mb-8 flex flex-wrap gap-2">
            {["Все", ...cats].map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  active === c
                    ? "border-amber-400 bg-amber-400 font-semibold text-zinc-950"
                    : "border-white/10 text-zinc-300 hover:border-amber-400 hover:text-amber-400"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="mb-8 flex flex-wrap gap-4 text-sm text-zinc-500">
            <span>Разделы:</span>
            {sub.map((s) => (
              <Link
                key={s.path}
                to={s.path}
                className={`hover:text-amber-400 ${s.path === path ? "text-amber-400" : ""}`}
              >
                {s.label}
              </Link>
            ))}
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {shown.map((w, i) => (
              <figure
                key={w.title + i}
                className="group relative aspect-[3/4] overflow-hidden rounded-3xl"
              >
                <img
                  src={w.img}
                  alt={w.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                <figcaption className="absolute bottom-0 p-5">
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-zinc-950">
                    {w.cat}
                  </span>
                  <div className="mt-2 text-lg font-bold text-white">
                    {w.title}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-8 text-sm text-zinc-600">
            Иллюстрации демонстрационные — замените на фотографии реальных
            работ.
          </p>
        </div>
      </section>
      <OrderForm title="Хотите так же?" />
    </>
  );
}
