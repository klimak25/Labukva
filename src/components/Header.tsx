import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { menu, type Node } from "../sitemap";
import { telHref, useNavLabel, useSite } from "../cms/store";

function Panel({ node, mega }: { node: Node; mega: boolean }) {
  const label = useNavLabel();
  const kids = node.children ?? [];
  return (
    <div
      className={`invisible absolute top-full pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 ${
        mega ? "inset-x-0" : "left-0 w-72"
      }`}
    >
      <div
        className={`rounded-2xl border border-white/10 bg-zinc-950/95 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl ${mega ? "mx-auto max-w-7xl" : ""}`}
      >
        <div
          className={
            mega ? "grid gap-x-8 gap-y-6 lg:grid-cols-4" : "grid gap-1"
          }
        >
          {kids.map((k) => (
            <div key={k.path}>
              <Link
                to={k.path}
                className="block rounded-lg px-2 py-1.5 text-sm font-semibold text-white transition hover:text-amber-400"
              >
                {label(k.path, k.label)}
              </Link>
              {k.children && (
                <div className="mt-1 grid gap-0.5 border-l border-white/10 pl-3">
                  {k.children.map((c) => (
                    <Link
                      key={c.path}
                      to={c.path}
                      className="rounded px-2 py-1 text-xs text-zinc-400 transition hover:text-amber-400"
                    >
                      {label(c.path, c.label)}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { contacts } = useSite();
  const label = useNavLabel();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setExpanded(null);
  }, [pathname]);

  const solid = scrolled || open || pathname !== "/";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition ${solid ? "bg-zinc-950/90 shadow-lg shadow-black/30 backdrop-blur-lg" : "bg-transparent"}`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:h-20">
        <Link to="/" className="text-2xl font-black tracking-tight text-white">
          La
          <span className="text-amber-400 [text-shadow:0_0_18px_rgba(251,191,36,.8)]">
            Bukva
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {menu.map((n) => {
            const mega = !!n.children && n.children.some((c) => c.children);
            return (
              <div
                key={n.path}
                className={`group ${mega ? "static" : "relative"} py-6`}
              >
                <NavLink
                  to={n.path}
                  className={({ isActive }) =>
                    `flex items-center gap-1 text-sm font-medium transition hover:text-amber-400 ${isActive ? "text-amber-400" : "text-zinc-300"}`
                  }
                >
                  {label(n.path, n.label)}
                  {n.children && (
                    <span className="text-[10px] opacity-60">▾</span>
                  )}
                </NavLink>
                {n.children && <Panel node={n} mega={mega} />}
              </div>
            );
          })}
          <NavLink
            to="/designer"
            className={({ isActive }) =>
              `text-sm font-medium transition hover:text-amber-400 ${isActive ? "text-amber-400" : "text-zinc-300"}`
            }
          >
            Конструктор
          </NavLink>
        </nav>

        <div className="hidden items-center gap-5 xl:flex">
          <a
            href={telHref(contacts.phone)}
            className="font-semibold text-white hover:text-amber-400"
          >
            {contacts.phone}
          </a>
          <Link
            to="/contact"
            className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-zinc-950 shadow-[0_0_25px_rgba(251,191,36,.45)] transition hover:bg-amber-300"
          >
            Заказать звонок
          </Link>
          <Link
            to="/admin"
            className="rounded-full border border-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-400 transition hover:border-amber-400 hover:text-amber-300"
          >
            Админка
          </Link>
        </div>

        <button
          aria-label="Меню"
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
        >
          <span
            className={`h-0.5 w-6 bg-white transition ${open ? "translate-y-2 rotate-45" : ""}`}
          />
          <span
            className={`h-0.5 w-6 bg-white transition ${open ? "opacity-0" : ""}`}
          />
          <span
            className={`h-0.5 w-6 bg-white transition ${open ? "-translate-y-2 -rotate-45" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-white/10 px-5 pb-8 lg:hidden">
          <nav className="flex flex-col">
            {menu.map((n) => (
              <div key={n.path} className="border-b border-white/5">
                <div className="flex items-center justify-between">
                  <Link
                    to={n.path}
                    className="flex-1 py-3 text-lg text-zinc-100"
                  >
                    {label(n.path, n.label)}
                  </Link>
                  {n.children && (
                    <button
                      onClick={() =>
                        setExpanded(expanded === n.path ? null : n.path)
                      }
                      className="px-3 py-3 text-amber-400"
                      aria-label="Раскрыть"
                    >
                      {expanded === n.path ? "−" : "+"}
                    </button>
                  )}
                </div>
                {n.children && expanded === n.path && (
                  <div className="mb-3 grid gap-1 border-l border-amber-400/40 pl-4">
                    {n.children.map((c) => (
                      <div key={c.path}>
                        <Link
                          to={c.path}
                          className="block py-1.5 text-zinc-200"
                        >
                          {label(c.path, c.label)}
                        </Link>
                        {c.children?.map((g) => (
                          <Link
                            key={g.path}
                            to={g.path}
                            className="block py-1 pl-4 text-sm text-zinc-400"
                          >
                            {label(g.path, g.label)}
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link
              to="/designer"
              className="border-b border-white/5 py-3 text-lg text-zinc-100"
            >
              Конструктор
            </Link>
            <Link
              to="/admin"
              className="border-b border-white/5 py-3 text-lg text-zinc-100"
            >
              Админка
            </Link>
          </nav>
          <a
            href={telHref(contacts.phone)}
            className="mt-5 block text-lg font-bold text-amber-400"
          >
            {contacts.phone}
          </a>
        </div>
      )}
    </header>
  );
}
