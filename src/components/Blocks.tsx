import { ReactNode } from "react";
import { Link } from "react-router-dom";

export type Block = [string, any];

function Table({ rows }: { rows: string[][] }) {
  // single-column table → list
  if (rows.every((r) => r.length === 1)) {
    return (
      <ul className="my-6 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60">
        {rows.map((r, i) => (
          <li key={i} className="px-5 py-3 text-zinc-300">
            {r[0]}
          </li>
        ))}
      </ul>
    );
  }
  // spec sheet: "Label:" | value
  if (rows.every((r) => r.length === 2 && r[0].trim().endsWith(":"))) {
    return (
      <dl className="my-6 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
        {rows.map((r, i) => (
          <div key={i} className="bg-zinc-900 p-5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-amber-400">{r[0].replace(/:$/, "")}</dt>
            <dd className="mt-1 text-zinc-200">{r[1]}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const cols = Math.max(...rows.map((r) => r.length));
  const [head, ...body] = rows;
  return (
    <div className="my-6 overflow-x-auto rounded-2xl border border-white/10">
      <table className="w-full min-w-[480px] border-collapse text-left text-sm">
        <thead className="bg-amber-400/10 text-amber-300">
          <tr>
            {head.map((c, i) => (
              <th key={i} colSpan={head.length === 1 ? cols : 1} className="px-4 py-3 font-semibold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {body.map((r, i) => (
            <tr key={i} className="transition hover:bg-white/5">
              {r.map((c, j) => (
                <td key={j} colSpan={r.length === 1 ? cols : 1} className={`px-4 py-3 ${j === 0 ? "font-medium text-white" : "text-zinc-300"}`}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Blocks({ blocks }: { blocks: Block[] }) {
  const out: ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    const [t, v] = blocks[i];
    if (t === "li") {
      const items: string[] = [];
      const prev = blocks[i - 1];
      while (i < blocks.length && blocks[i][0] === "li") items.push(blocks[i++][1]);
      const steps = items.length <= 4 && prev && prev[0] === "h2" && /^Рассчитать/.test(prev[1]);
      out.push(
        steps ? (
          <ol key={i} className="my-6 grid gap-4 sm:grid-cols-2">
            {items.map((x, n) => (
              <li key={n} className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                <span className="text-3xl font-black text-amber-400 [text-shadow:0_0_20px_rgba(251,191,36,.5)]">{n + 1}</span>
                <span className="text-zinc-300">{x}</span>
              </li>
            ))}
          </ol>
        ) : (
          <ul key={i} className="my-5 space-y-2.5">
            {items.map((x, n) => (
              <li key={n} className="flex gap-3 text-zinc-300">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        )
      );
      continue;
    }
    const key = i++;
    if (t === "h2") out.push(<h2 key={key} className="mb-4 mt-12 border-l-4 border-amber-400 pl-4 text-2xl font-black text-white sm:text-3xl">{v}</h2>);
    else if (t === "h3") out.push(<h3 key={key} className="mb-3 mt-9 text-xl font-bold text-white">{v}</h3>);
    else if (t === "h4" || t === "h5" || t === "h6") out.push(<h4 key={key} className="mb-2 mt-7 text-lg font-semibold text-amber-300">{v}</h4>);
    else if (t === "table") out.push(<Table key={key} rows={v} />);
    else if (t === "btn")
      out.push(
        <Link key={key} to="/contact" className="my-3 mr-3 inline-block rounded-full bg-amber-400 px-6 py-3 font-bold text-zinc-950 transition hover:bg-amber-300">
          {v}
        </Link>
      );
    else if (typeof v === "string" && v.trim().startsWith("•")) {
      const parts = v.split("•").map((s: string) => s.trim()).filter(Boolean);
      out.push(
        <ul key={key} className="my-4 space-y-2">
          {parts.map((s: string, n: number) => (
            <li key={n} className="flex gap-3 text-zinc-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              {s}
            </li>
          ))}
        </ul>
      );
    } else out.push(<p key={key} className="my-4 leading-relaxed text-zinc-300">{v}</p>);
  }
  return <div>{out}</div>;
}
