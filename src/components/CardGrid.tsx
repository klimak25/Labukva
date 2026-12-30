import { Link } from "react-router-dom";
import { imageFor, type Node } from "../sitemap";
import { useContent, useNavLabel } from "../cms/store";

export default function CardGrid({
  nodes,
  cols = "lg:grid-cols-3",
}: {
  nodes: Node[];
  cols?: string;
}) {
  const { pages } = useContent();
  const label = useNavLabel();
  return (
    <div className={`grid gap-5 sm:grid-cols-2 ${cols}`}>
      {nodes.map((n) => {
        const page = pages[n.path];
        const title = label(n.path, n.label);
        const desc = page?.lead || n.desc;
        const image = page?.image || imageFor(n.path, n);
        return (
          <Link
            key={n.path}
            to={n.path}
            className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-3xl border border-white/10"
          >
            <img
              src={image}
              alt={title}
              className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/10" />
            <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition group-hover:bg-amber-400 group-hover:text-zinc-950">
              ↗
            </span>
            <div className="relative p-6">
              <h3 className="text-xl font-bold text-white">{title}</h3>
              {desc && <p className="mt-1.5 text-sm text-zinc-300">{desc}</p>}
              {n.children && (
                <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {n.children.length} раздела →
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
