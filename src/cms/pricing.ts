import type { Block } from "./store";

/** Числовой токен: «35 600», «25.000», «1500», «98.7» */
const NUMBER = /\d{1,3}(?:[\s\u00a0]\d{3})+(?:[.,]\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/g;

/** После числа идёт обозначение валюты — значит это точно цена */
const CURRENCY_AFTER = /^\s*(?:₽|руб(?:\.|лей|ля|ль)?|р\.|р\b)/i;
/** Перед числом не может стоять буква, цифра, знак или разделитель — иначе это размер/телефон/диапазон */
const BAD_BEFORE = /[\p{L}\p{N}+()\-–—.,/]/u;
/** Сразу после числа не может идти буква, %, дефис, точка и т.п. */
const BAD_AFTER = /[\p{L}\p{N}%\-–—.,/]/u;
/** Размерные обозначения: 841х1189, 3x6 */
const DIMENSION_AFTER = /^\s*[хx×*]/i;

/**
 * Пересчитывает цены в тексте на заданный процент.
 * Размеры, телефоны, диапазоны и прочие числа не трогаются.
 */
export function shiftPricesInText(text: string, percent: number): string {
  const whole = text.trim();

  return text.replace(NUMBER, (match, ...rest) => {
    const offset = rest[rest.length - 2] as number;
    const full = rest[rest.length - 1] as string;
    const before = full.slice(0, offset);
    const after = full.slice(offset + match.length);

    const prevChar = before.slice(-1);
    if (prevChar && BAD_BEFORE.test(prevChar)) return match;

    const currency = CURRENCY_AFTER.test(after);

    if (!currency) {
      if (DIMENSION_AFTER.test(after)) return match;
      const nextChar = after.slice(0, 1);
      if (nextChar && BAD_AFTER.test(nextChar)) return match;
    }

    const isWholeCell = whole === match;
    const hasThousandsSeparator = /[\s\u00a0]/.test(match) || /\.\d{3}/.test(match);

    if (!currency && !isWholeCell && !hasThousandsSeparator) return match;

    const raw = match
      .replace(/[\s\u00a0]/g, "")
      .replace(/\.(?=\d{3}\b)/g, "")
      .replace(",", ".");
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0 || value < 11) return match;

    const next = Math.round(value * (1 + percent / 100));
    return next.toLocaleString("ru-RU");
  });
}

/** Пересчитывает цены во всех блоках страницы */
export function shiftPricesInBlocks(blocks: Block[], percent: number): Block[] {
  return blocks.map(([type, value]) => {
    if (type === "table" && Array.isArray(value)) {
      return [type, (value as string[][]).map((row) => row.map((cell) => shiftPricesInText(cell, percent)))];
    }
    if (typeof value === "string") return [type, shiftPricesInText(value, percent)];
    return [type, value];
  });
}
