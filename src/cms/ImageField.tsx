import { useState } from "react";
import { mediaLibrary, readImageFile, isDataUrl } from "./images";
import { btnGhost, btnIcon, field, Label, Hint, Banner } from "./ui";

export default function ImageField({
  value,
  onChange,
  label = "Изображение",
  hint,
}: {
  value?: string;
  onChange: (src: string) => void;
  label?: string;
  hint?: string;
}) {
  const [error, setError] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setError("");
    try {
      onChange(await readImageFile(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка загрузки файла");
    }
  };

  return (
    <div>
      <Label>{label}</Label>

      <div className="flex items-start gap-3">
        <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-950">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-zinc-600">нет</div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <input
            className={field}
            value={isDataUrl(value) ? "" : (value ?? "")}
            placeholder={isDataUrl(value) ? "Загруженный файл" : "Ссылка: /assets/... или https://..."}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className={`${btnGhost} cursor-pointer`}>
              Загрузить файл
              <input type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
            </label>
            <button className={btnGhost} onClick={() => setShowLibrary(!showLibrary)}>
              Библиотека
            </button>
            {value && (
              <button className={btnIcon} title="Очистить" onClick={() => onChange("")}>
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {showLibrary && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {mediaLibrary.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                onChange(m.src);
                setShowLibrary(false);
              }}
              className="group overflow-hidden rounded-xl border border-white/10 transition hover:border-amber-400"
            >
              <img src={m.src} alt={m.label} className="h-20 w-full object-cover" />
              <span className="block px-2 py-1.5 text-left text-[11px] text-zinc-400 group-hover:text-amber-300">{m.label}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-2">
          <Banner tone="error">{error}</Banner>
        </div>
      )}
      {hint && <Hint>{hint}</Hint>}
    </div>
  );
}
