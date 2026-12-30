import { Link } from "react-router-dom";
import Blocks, { type Block } from "../components/Blocks";
import PageHero from "../components/PageHero";
import CardGrid from "../components/CardGrid";
import OrderForm from "../components/OrderForm";
import { findNode, imageFor, parentOf } from "../sitemap";
import { telHref, useNavLabel, usePage, useSite } from "../cms/store";

export default function ContentPage({ path }: { path: string }) {
  const page = usePage(path);
  const { contacts } = useSite();
  const label = useNavLabel();
  const node = findNode(path);
  const parent = parentOf(path);
  const siblings = parent?.children ?? [];
  const isLetters =
    path.startsWith("/products/light-letters") ||
    path === "/stainless-steel-letters";
  const isPanels =
    path.startsWith("/products/light-panels") ||
    path === "/light-boxes" ||
    path === "/brackets" ||
    path === "/tables" ||
    path === "/poligraphia";
  const isRepair = path === "/remont_vyvesok";
  const legal = ["/privacy", "/standard", "/finance", "/guarantee"].includes(
    path,
  );
  const title = page?.h1 || node?.label || page?.title || "Страница";
  const hasSide = siblings.length > 1;
  const blocks: Block[] = page?.blocks ?? [];
  const lead = page?.lead || (!blocks.length ? node?.desc : undefined);
  const heroImage: string = page?.image || imageFor(path, node);

  return (
    <>
      <PageHero title={title} path={path} image={heroImage} lead={lead} />

      <section className="bg-zinc-950 py-14">
        <div
          className={`mx-auto max-w-7xl px-5 ${hasSide ? "grid gap-10 lg:grid-cols-[1fr_300px]" : ""}`}
        >
          <article className={hasSide ? "min-w-0" : "mx-auto max-w-4xl"}>
            {blocks.length > 0 && <Blocks blocks={blocks} />}

            {node?.children && (
              <div className={blocks.length ? "mt-14" : ""}>
                {blocks.length ? (
                  <h2 className="mb-6 text-2xl font-black text-white sm:text-3xl">
                    Разделы
                  </h2>
                ) : null}
                <CardGrid nodes={node.children} />
              </div>
            )}

            {!page && !node?.children && (
              <p className="text-zinc-400">Информация скоро появится.</p>
            )}

            {legal && (
              <p className="mt-10 text-sm text-zinc-500">
                Остались вопросы?{" "}
                <Link to="/contact" className="text-amber-400 hover:underline">
                  Свяжитесь с нами
                </Link>
              </p>
            )}
          </article>

          {hasSide && (
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-5">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-amber-400">
                  {parent ? label(parent.path, parent.label) : ""}
                </h3>
                <ul className="space-y-1">
                  {siblings.map((s) => (
                    <li key={s.path}>
                      <Link
                        to={s.path}
                        className={`block rounded-xl px-3 py-2 text-sm transition ${
                          s.path === path
                            ? "bg-amber-400 font-semibold text-zinc-950"
                            : "text-zinc-300 hover:bg-white/5 hover:text-amber-400"
                        }`}
                      >
                        {label(s.path, s.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 rounded-3xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-zinc-300">
                <div className="font-bold text-white">Нужна консультация?</div>
                <a
                  href={telHref(contacts.phone)}
                  className="mt-2 block text-lg font-bold text-amber-400"
                >
                  {contacts.phone}
                </a>
                <div className="mt-1 text-zinc-500">{contacts.email}</div>
              </div>
            </aside>
          )}
        </div>
      </section>

      {!legal && path !== "/contact" && (
        <OrderForm
          calc={isLetters}
          repair={isRepair}
          title={
            isLetters || isPanels
              ? "Рассчитать стоимость"
              : isRepair
                ? "Заявка на ремонт вывески"
                : "Оставить заявку"
          }
          subtitle={
            isLetters
              ? "Укажите текст, высоту и шрифт — в течение 15 минут получите обратный ответ с ориентировочной ценой."
              : "Оставьте контакты — перезвоним, обсудим задачу и сделаем расчёт."
          }
        />
      )}
    </>
  );
}
