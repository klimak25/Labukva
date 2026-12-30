import { useState } from "react";
import { Link } from "react-router-dom";
import type { PageContent, Result } from "./store";
import { patchPage, resetPage, useContent } from "./store";
import { shiftPricesInBlocks } from "./pricing";
import BlockEditor from "./BlockEditor";
import ImageField from "./ImageField";
import {
  Banner,
  Card,
  Hint,
  Label,
  btnDanger,
  btnGhost,
  btnPrimary,
  field,
} from "./ui";

export default function PageEditor({ path }: { path: string }) {
  const content = useContent();
  const page = content.pages[path];
  const [percent, setPercent] = useState(10);
  const [message, setMessage] = useState<Result | null>(null);
  const [pricesDone, setPricesDone] = useState<number | null>(null);

  if (!page) {
    return (
      <Banner tone="error">
        Страница <code className="text-amber-400">{path}</code> не найдена в
        контенте.
      </Banner>
    );
  }

  const save = (patch: Partial<PageContent>) => {
    const res = patchPage(path, patch);
    if (!res.ok) setMessage(res);
  };

  const applyPrices = () => {
    const res = patchPage(path, {
      blocks: shiftPricesInBlocks(page.blocks, percent),
    });
    if (res.ok) {
      setPricesDone(percent);
      setMessage(null);
    } else setMessage(res);
  };

  const reset = () => {
    setPricesDone(null);
    setMessage(resetPage(path));
  };

  return (
    <div className="space-y-5">
      {message && (
        <Banner tone={message.ok ? "success" : "error"}>
          {message.ok
            ? "Страница сброшена к исходному состоянию"
            : message.error}
        </Banner>
      )}

      {pricesDone !== null && (
        <Banner tone="success">
          Цены пересчитаны: коэффициент {(1 + pricesDone / 100).toFixed(2)}
          {pricesDone > 0 ? ` (+${pricesDone}%)` : ` (${pricesDone}%)`}.
        </Banner>
      )}

      <Card
        title="Шапка страницы"
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to={path} className={btnGhost}>
              Открыть страницу →
            </Link>
            <button className={btnDanger} onClick={reset}>
              Сбросить к исходному
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <Label>H1 — крупный заголовок страницы</Label>
            <input
              className={field}
              value={page.h1 ?? ""}
              onChange={(e) => save({ h1: e.target.value })}
              placeholder={page.title}
            />
            <Hint>
              Крупный заголовок в шапке страницы. Из него же берётся название
              страницы для поисковиков.
            </Hint>
          </div>
          <div>
            <Label>Короткое название в меню</Label>
            <input
              className={field}
              value={page.nav ?? ""}
              onChange={(e) => save({ nav: e.target.value })}
              placeholder="Например: Световые буквы"
            />
            <Hint>
              Показывается в меню, футере и карточках разделов — держите его
              коротким.
            </Hint>
          </div>
          <div>
            <Label>Подзаголовок (lead)</Label>
            <textarea
              className={`${field} min-h-[70px]`}
              value={page.lead ?? ""}
              onChange={(e) => save({ lead: e.target.value })}
            />
            <Hint>
              Показывается под заголовком в шапке страницы и на карточках
              разделов.
            </Hint>
          </div>
          <ImageField
            label="Картинка шапки (hero)"
            value={page.image}
            onChange={(image) => save({ image })}
            hint="Если не задана — используется изображение родительского раздела."
          />
        </div>
      </Card>

      <Card title="Массовое изменение цен">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <Label>Процент</Label>
            <input
              className={`${field} w-28`}
              type="number"
              value={percent}
              onChange={(e) => setPercent(Number(e.target.value))}
            />
          </div>
          <button className={btnPrimary} onClick={applyPrices}>
            Применить к ценам страницы
          </button>
        </div>
        <Hint>
          Умножает цены на (1 + процент/100); отрицательное значение уменьшает.
          Размеры, телефоны, сроки и диапазоны не затрагиваются. Чтобы
          пересчитать цену без валюты, она должна быть отдельной ячейкой таблицы
          или числом с пробелом-разделителем тысяч (например 35 600).
        </Hint>
      </Card>

      <Card title="Блоки контента">
        <BlockEditor
          blocks={page.blocks}
          onChange={(blocks) => save({ blocks })}
        />
      </Card>
    </div>
  );
}
