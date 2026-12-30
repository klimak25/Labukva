import { ReactNode } from "react";

export const field =
  "w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-amber-400";

export const btnPrimary =
  "rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50";

export const btnGhost =
  "rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-amber-400 hover:text-amber-300 disabled:opacity-50";

export const btnDanger =
  "rounded-xl border border-red-500/40 px-4 py-2.5 text-sm font-semibold text-red-400 transition hover:bg-red-500/10";

export const btnIcon =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-xs text-zinc-400 transition hover:border-amber-400 hover:text-amber-300 disabled:opacity-30";

export function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">{children}</span>;
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-xs leading-relaxed text-zinc-500">{children}</p>;
}

export function Banner({ tone = "info", children }: { tone?: "info" | "error" | "success"; children: ReactNode }) {
  const tones = {
    info: "border-white/10 bg-white/5 text-zinc-300",
    error: "border-red-500/40 bg-red-500/10 text-red-300",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  } as const;
  return <div className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>;
}
