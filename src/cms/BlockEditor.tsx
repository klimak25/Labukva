import { useState } from "react";
import type { Block } from "./store";
import { btnIcon, btnGhost, Hint, field } from "./ui";

const TYPES: { type: string; label: string }[] = [
  { type: "h2", label: "Заголовок H2" },
  { type: "h3", label: "Заголовок H3" },
  { type: "h4", label: "Заголовок H4" },
  { type: "p", label: "Абзац" },
  { type: "li", label: "Пункт списка" },
  { type: "table", label: "Таблица / прайс" },
  { type: "btn", label: "Кнопка" },
];

const typeLabel: Record<string, string> = Object.fromEntries(
  TYPES.map((t) => [t.type, t.label]),
);

function rowsToText(rows: string[][]): string {
  return rows.map((r) => r.join(" | ")).join("\n");
}

function textToRows(text: string): string[][] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split("|").map((c) => c.trim()));
}

export default function BlockEditor({
  blocks,
  onChange,
}: {
  blocks: Block[];
  onChange: (blocks: Block[]) => void;
}) {
  const [openTable, setOpenTable] = useState<number | null>(null);

  const set = (i: number, block: Block) =>
    onChange(blocks.map((b, n) => (n === i ? block : b)));
  const remove = (i: number) => onChange(blocks.filter((_, n) => n !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = (type: string) => {
    const value = type === "table" ? [["Заголовок", "Значение"]] : "";
    onChange([...blocks, [type, value]]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Добавить блок:
        </span>
        {TYPES.map((t) => (
          <button key={t.type} onClick={() => add(t.type)} className={btnGhost}>
            + {t.label}
          </button>
        ))}
      </div>

      {blocks.length === 0 && (
        <Hint>Блоков пока нет. Добавьте нужные элементы выше.</Hint>
      )}

      {blocks.map((b, i) => {
        const [type, value] = b;
        const isTable = type === "table";
        return (
          <div
            key={i}
            className="rounded-2xl border border-white/10 bg-zinc-900/40 p-4"
          >
            <div className="mb-3 flex items-center gap-2">
              <span className="rounded-lg bg-amber-400/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400">
                {typeLabel[type] ?? type}
              </span>
              <span className="text-xs text-zinc-600">#{i + 1}</span>
              <div className="ml-auto flex items-center gap-1.5">
                <button
                  className={btnIcon}
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  title="Выше"
                >
                  ↑
                </button>
                <button
                  className={btnIcon}
                  onClick={() => move(i, 1)}
                  disabled={i === blocks.length - 1}
                  title="Ниже"
                >
                  ↓
                </button>
                <button
                  className={btnIcon}
                  onClick={() => remove(i)}
                  title="Удалить"
                >
                  ✕
                </button>
              </div>
            </div>

            {isTable ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    className={btnGhost}
                    onClick={() =>
                      set(i, ["table", [...(value as string[][]), [""]]])
                    }
                  >
                    + строка
                  </button>
                  <button
                    className={btnGhost}
                    onClick={() => setOpenTable(openTable === i ? null : i)}
                  >
                    {openTable === i
                      ? "Скрыть ячейки"
                      : "Редактировать по ячейкам"}
                  </button>
                  <span className="text-xs text-zinc-500">
                    строк: {(value as string[][]).length} · формат «Цена | 12
                    500»
                  </span>
                </div>

                {openTable === i ? (
                  <div className="space-y-2">
                    {(value as string[][]).map((row, r) => (
                      <div key={r} className="flex flex-wrap items-start gap-2">
                        {row.map((cell, c) => (
                          <input
                            key={c}
                            className={`${field} min-w-[140px] flex-1`}
                            value={cell}
                            onChange={(e) => {
                              const rows = (value as string[][]).map(
                                (rr, ri) =>
                                  ri === r
                                    ? rr.map((cc, ci) =>
                                        ci === c ? e.target.value : cc,
                                      )
                                    : rr,
                              );
                              set(i, ["table", rows]);
                            }}
                          />
                        ))}
                        <button
                          className={btnIcon}
                          title="Удалить строку"
                          onClick={() =>
                            set(i, [
                              "table",
                              (value as string[][]).filter((_, ri) => ri !== r),
                            ])
                          }
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <textarea
                    className={`${field} min-h-[110px] font-mono text-xs`}
                    value={rowsToText(value as string[][])}
                    onChange={(e) =>
                      set(i, ["table", textToRows(e.target.value)])
                    }
                    placeholder={
                      "Наименование | Цена\nБуквы с подсветкой | 4 500"
                    }
                  />
                )}
              </div>
            ) : type === "btn" ? (
              <input
                className={field}
                value={String(value)}
                onChange={(e) => set(i, [type, e.target.value])}
                placeholder="Текст кнопки"
              />
            ) : (
              <textarea
                className={`${field} min-h-[80px]`}
                value={String(value)}
                onChange={(e) => set(i, [type, e.target.value])}
                placeholder="Текст блока"
              />
            )}
          </div>
        );
      })}

      {blocks.length > 0 && (
        <Hint>
          Изменения сразу применяются к странице сайта — откройте её по кнопке
          «Открыть страницу» вверху.
        </Hint>
      )}
    </div>
  );
}
