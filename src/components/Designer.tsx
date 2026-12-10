import { useState } from "react";
import { Link } from "react-router-dom";
import { letterTypes } from "../data";

const colors = [
  { name: "Тёплый", hex: "#fbbf24" },
  { name: "Белый", hex: "#f4f4f5" },
  { name: "Красный", hex: "#ef4444" },
  { name: "Синий", hex: "#38bdf8" },
  { name: "Зелёный", hex: "#4ade80" },
  { name: "Розовый", hex: "#f472b6" },
];

function letterStyle(mode: string, color: string, night: boolean): React.CSSProperties {
  const glow = (r: number) => `0 0 ${r}px ${color}`;
  const off: React.CSSProperties = { color: "#52525b", textShadow: "0 2px 0 #27272a, 0 4px 0 #18181b" };
  switch (mode) {
    case "face":
      return night
        ? { color, textShadow: `${glow(10)}, ${glow(30)}, ${glow(60)}` }
        : { color: "#d4d4d8", textShadow: "0 2px 0 #a1a1aa, 0 4px 0 #71717a" };
    case "daynight":
      return night
        ? { color, textShadow: `${glow(12)}, ${glow(40)}` }
        : { color: color, filter: "saturate(.6) brightness(.8)", textShadow: "0 3px 0 rgba(0,0,0,.4)" };
    case "both":
      return night
        ? { color, textShadow: `${glow(6)}, ${glow(20)}, ${glow(45)}, ${glow(90)}` }
        : { color: "#e4e4e7", textShadow: "0 2px 0 #a1a1aa" };
    case "edge":
      return night
        ? { color: "#e4e4e7", WebkitTextStroke: `1px ${color}`, textShadow: `${glow(14)}, ${glow(36)}` }
        : { color: "#e4e4e7", textShadow: "0 3px 0 #71717a" };
    case "halo":
      return night
        ? { color: "#18181b", textShadow: `0 0 8px ${color}, 0 0 25px ${color}, 0 0 55px ${color}` }
        : { color: "#27272a", textShadow: "0 2px 0 #52525b" };
    case "dots":
      return night
        ? {
            color: "transparent",
            WebkitTextStroke: `2px ${color}`,
            textShadow: `${glow(10)}`,
            letterSpacing: "0.08em",
          }
        : { color: "transparent", WebkitTextStroke: "2px #71717a" };
    case "flat":
      return night
        ? { color, opacity: 0.9, textShadow: `${glow(8)}` }
        : { color: "#a1a1aa", textShadow: "3px 3px 0 #52525b" };
    case "steel":
      return {
        backgroundImage: "linear-gradient(180deg,#f4f4f5 0%,#a1a1aa 45%,#52525b 55%,#d4d4d8 100%)",
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter: night ? `drop-shadow(0 0 14px ${color}66)` : "drop-shadow(0 3px 2px rgba(0,0,0,.5))",
      };
    default:
      return off;
  }
}

export default function Designer({ bare = false }: { bare?: boolean }) {
  const [text, setText] = useState("LaBukva");
  const [color, setColor] = useState(colors[0].hex);
  const [mode, setMode] = useState(letterTypes[0].mode);
  const [night, setNight] = useState(true);

  const current = letterTypes.find((l) => l.mode === mode)!;

  return (
    <section id="designer" className={`relative bg-zinc-950 ${bare ? "py-14" : "py-24"}`}>
      <div className="mx-auto max-w-7xl px-5">
        <div className={`max-w-2xl ${bare ? "hidden" : ""}`}>
          <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Конструктор вывески</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">Объёмные буквы с подсветкой</h2>
          <p className="mt-4 text-zinc-400">
            Объёмные буквы можно монтировать на любые поверхности — снаружи и внутри помещений. Выберите тип подсветки и
            посмотрите, как будет выглядеть ваша вывеска днём и ночью.
          </p>
        </div>

        <div className={`${bare ? "" : "mt-12"} grid gap-8 lg:grid-cols-[1fr_380px]`}>
          {/* preview */}
          <div
            className={`relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 p-6 transition-colors duration-700 ${
              night ? "bg-gradient-to-b from-slate-950 to-zinc-900" : "bg-gradient-to-b from-sky-300 to-sky-100"
            }`}
          >
            <div
              className="absolute inset-x-0 bottom-0 h-1/3 opacity-60"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 2px, transparent 2px 60px), repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, transparent 2px 30px)",
              }}
            />
            <div
              className="relative max-w-full select-none break-words text-center text-6xl font-black leading-tight transition-all duration-500 sm:text-8xl"
              style={letterStyle(mode, color, night)}
            >
              {text || "Ваш текст"}
            </div>
            <button
              onClick={() => setNight(!night)}
              className="absolute right-4 top-4 rounded-full bg-black/50 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-black/70"
            >
              {night ? "🌙 Ночь" : "☀️ День"}
            </button>
            <p className="relative mt-8 max-w-md text-center text-sm text-zinc-300 mix-blend-normal">
              <b className={night ? "text-white" : "text-slate-800"}>{current.name}.</b>{" "}
              <span className={night ? "text-zinc-400" : "text-slate-700"}>{current.desc}</span>
            </p>
          </div>

          {/* controls */}
          <div className="space-y-6 rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
            <div>
              <label className="mb-2 block text-sm text-zinc-400">Текст вывески</label>
              <input
                value={text}
                maxLength={14}
                onChange={(e) => setText(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-lg text-white outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <span className="mb-2 block text-sm text-zinc-400">Цвет свечения</span>
              <div className="flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button
                    key={c.hex}
                    title={c.name}
                    onClick={() => setColor(c.hex)}
                    style={{ background: c.hex, boxShadow: color === c.hex ? `0 0 18px ${c.hex}` : "none" }}
                    className={`h-10 w-10 rounded-full border-2 transition hover:scale-110 ${
                      color === c.hex ? "border-white" : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <span className="mb-2 block text-sm text-zinc-400">Тип букв</span>
              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1">
                {letterTypes.map((l) => (
                  <button
                    key={l.mode}
                    onClick={() => setMode(l.mode)}
                    className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${
                      mode === l.mode
                        ? "border-amber-400 bg-amber-400/10 text-amber-300"
                        : "border-white/10 text-zinc-300 hover:border-white/30"
                    }`}
                  >
                    {l.name}
                  </button>
                ))}
              </div>
            </div>
            <Link
              to="/products/light-letters"
              className="block rounded-xl bg-amber-400 py-3.5 text-center font-bold text-zinc-950 transition hover:bg-amber-300"
            >
              Рассчитать стоимость
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
