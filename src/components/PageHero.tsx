import { Link } from "react-router-dom";
import { trail } from "../sitemap";
import { useNavLabel } from "../cms/store";

export default function PageHero({
  title,
  path,
  image,
  lead,
}: {
  title: string;
  path: string;
  image: string;
  lead?: string;
}) {
  const label = useNavLabel();
  const t = trail(path) ?? [];
  return (
    <section className="relative overflow-hidden border-b border-white/10 pt-28 lg:pt-36">
      <img
        src={image}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-zinc-950/40" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 to-transparent" />
      <div className="relative mx-auto max-w-7xl px-5 pb-14 lg:pb-20">
        <nav className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
          <Link to="/" className="hover:text-amber-400">
            Главная
          </Link>
          {t.slice(0, -1).map((n) => (
            <span key={n.path} className="flex items-center gap-2">
              <span>/</span>
              <Link to={n.path} className="hover:text-amber-400">
                {label(n.path, n.label)}
              </Link>
            </span>
          ))}
          {t.length > 0 && (
            <span className="flex items-center gap-2">
              <span>/</span>
              <span className="text-zinc-300">
                {label(t[t.length - 1].path, t[t.length - 1].label)}
              </span>
            </span>
          )}
        </nav>
        <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {lead && <p className="mt-5 max-w-2xl text-lg text-zinc-400">{lead}</p>}
      </div>
    </section>
  );
}
