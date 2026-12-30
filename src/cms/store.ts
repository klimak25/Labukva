import { useSyncExternalStore } from "react";
import pagesJson from "../content/pages.json";
import { contacts as contactsSeed, stats as statsSeed } from "../data";
import { flatten, footerLinks } from "../sitemap";
import heroImg from "../assets/hero.jpg";
import neonImg from "../assets/neon.jpg";
import lightboxImg from "../assets/lightbox.jpg";
import workshopImg from "../assets/workshop.jpg";

/* ------------------------------------------------------------------ */
/*  Типы                                                              */
/* ------------------------------------------------------------------ */

/** Блок контента страницы: [тип, значение] — совместим с components/Blocks.tsx */
export type Block = [string, any];

export interface PageContent {
  title: string;
  /** Короткое название для меню, футера и карточек */
  nav?: string;
  h1?: string;
  lead?: string;
  image?: string;
  blocks: Block[];
}

export interface FeaturedCard {
  title: string;
  text: string;
  img: string;
  to: string;
}

export interface HeroContent {
  badge: string;
  title: string;
  accent: string;
  subtitle: string;
  primaryCta: string;
  secondaryCta: string;
  image: string;
}

export interface ContactsContent {
  phone: string;
  email: string;
  address: string;
}

export interface SiteContent {
  hero: HeroContent;
  stats: { value: string; label: string }[];
  contacts: ContactsContent;
  featured: FeaturedCard[];
}

export interface Content {
  version: number;
  updatedAt: string;
  pages: Record<string, PageContent>;
  site: SiteContent;
}

export interface Result {
  ok: boolean;
  error?: string;
}

/** Состояние обмена с сервером */
export type SaveStatus =
  | "idle"
  | "saving"
  | "saved"
  | "error"
  | "conflict"
  | "unauthorized";

export interface SaveState {
  status: SaveStatus;
  error: string;
  /** Есть ли связь с сервером контента */
  online: boolean;
}

/* ------------------------------------------------------------------ */
/*  Константы                                                         */
/* ------------------------------------------------------------------ */

export const CACHE_KEY = "labukva.content.cache.v1";
export const TOKEN_KEY = "labukva.admin.token";
export const SPECIAL_PATHS = ["/contact", "/designer"];
export const PORTFOLIO_PREFIX = "/portfolio";

const API = "/api/content";
const POLL_INTERVAL_MS = 30_000;

const RAW_PAGES = pagesJson as unknown as Record<
  string,
  { title?: string; h1?: string; blocks?: Block[] }
>;

/** Короткие названия разделов, взятые из навигации (sitemap) */
const NAV_LABELS: Record<string, string> = Object.fromEntries(
  [...flatten(), ...footerLinks].map((n) => [n.path, n.label]),
);

/* ------------------------------------------------------------------ */
/*  Значения по умолчанию (пока админ ничего не менял)                */
/* ------------------------------------------------------------------ */

function isObj(v: unknown): v is Record<string, any> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function str(v: unknown, fallback: string): string {
  return typeof v === "string" ? v : fallback;
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function defaultPages(): Record<string, PageContent> {
  const out: Record<string, PageContent> = {};
  for (const [path, p] of Object.entries(RAW_PAGES)) {
    out[path] = {
      title: p.title ?? path,
      nav: NAV_LABELS[path],
      h1: p.h1,
      blocks: clone(p.blocks ?? []),
    };
  }
  // страницы с собственными компонентами — редактируем только шапку
  out["/contact"] = {
    title: "Контакты",
    nav: NAV_LABELS["/contact"] ?? "Контакты",
    h1: "Свяжитесь с нами",
    lead: "Звоните, пишите в мессенджеры или оставьте заявку — ответим в течение 15 минут.",
    blocks: [],
  };
  out["/designer"] = {
    title: "Конструктор вывески",
    nav: "Конструктор",
    h1: "Конструктор вывески",
    lead: "Подберите тип подсветки и цвет, посмотрите вывеску днём и ночью.",
    blocks: [],
  };
  return out;
}

function defaultSite(): SiteContent {
  return {
    hero: {
      badge: "Производство рекламных конструкций с 2013 года",
      title: "Рекламные решения, которые",
      accent: "светятся",
      subtitle:
        "Создаём уникальные рекламные конструкции и баннеры, чтобы ваш бизнес выделялся на рынке. Изготовление, доставка и монтаж.",
      primaryCta: "Связаться с нами",
      secondaryCta: "Попробовать конструктор →",
      image: heroImg,
    },
    stats: statsSeed.map((s) => ({ ...s })),
    contacts: {
      phone: contactsSeed.phone,
      email: contactsSeed.email,
      address: contactsSeed.address,
    },
    featured: [
      {
        title: "Световые буквы",
        text: "Лицевая, торцевая, контражур, день-ночь",
        img: heroImg,
        to: "/products/light-letters",
      },
      {
        title: "Неоновая реклама",
        text: "Гибкий неон для интерьера и улицы",
        img: neonImg,
        to: "/portfolio/neon",
      },
      {
        title: "Стелы и световые короба",
        text: "Пилоны, лайтбоксы, панель-кронштейны",
        img: lightboxImg,
        to: "/steles-and-pylons",
      },
      {
        title: "Печать и интерьер",
        text: "Баннеры, таблички, стенды, полиграфия",
        img: workshopImg,
        to: "/large-format-printing",
      },
    ],
  };
}

function defaults(): Content {
  return {
    version: 1,
    updatedAt: "",
    pages: defaultPages(),
    site: defaultSite(),
  };
}

/* ------------------------------------------------------------------ */
/*  Нормализация и слияние                                            */
/* ------------------------------------------------------------------ */

function normalizeBlock(raw: unknown): Block | null {
  if (!Array.isArray(raw) || raw.length < 2) return null;
  const [t, v] = raw;
  if (typeof t !== "string") return null;
  if (t === "table") {
    if (!Array.isArray(v)) return null;
    const rows = v
      .filter(Array.isArray)
      .map((r: unknown[]) => r.map((c) => String(c ?? "")));
    return [t, rows];
  }
  return [t, String(v ?? "")];
}

function normalizeBlocks(raw: unknown, fallback: Block[]): Block[] {
  if (!Array.isArray(raw)) return fallback;
  return raw.map(normalizeBlock).filter((b): b is Block => b !== null);
}

function normalizePage(
  raw: any,
  base: PageContent | undefined,
  path: string,
): PageContent {
  return {
    title: str(raw?.title, base?.title ?? path),
    nav: typeof raw?.nav === "string" ? raw.nav : base?.nav,
    h1: typeof raw?.h1 === "string" ? raw.h1 : base?.h1,
    lead: typeof raw?.lead === "string" ? raw.lead : base?.lead,
    image: typeof raw?.image === "string" ? raw.image : base?.image,
    blocks: normalizeBlocks(raw?.blocks, base?.blocks ?? []),
  };
}

function normalizeSite(raw: any, base: SiteContent): SiteContent {
  const h = isObj(raw?.hero) ? raw.hero : {};
  const hero: HeroContent = {
    badge: str(h.badge, base.hero.badge),
    title: str(h.title, base.hero.title),
    accent: str(h.accent, base.hero.accent),
    subtitle: str(h.subtitle, base.hero.subtitle),
    primaryCta: str(h.primaryCta, base.hero.primaryCta),
    secondaryCta: str(h.secondaryCta, base.hero.secondaryCta),
    image: str(h.image, base.hero.image),
  };
  const stats = Array.isArray(raw?.stats)
    ? raw.stats
        .filter(isObj)
        .map((s: any) => ({ value: str(s.value, ""), label: str(s.label, "") }))
    : base.stats;
  const c = isObj(raw?.contacts) ? raw.contacts : {};
  const contacts: ContactsContent = {
    phone: str(c.phone, base.contacts.phone),
    email: str(c.email, base.contacts.email),
    address: str(c.address, base.contacts.address),
  };
  const featured = Array.isArray(raw?.featured)
    ? raw.featured.filter(isObj).map((f: any) => ({
        title: str(f.title, ""),
        text: str(f.text, ""),
        img: str(f.img, heroImg),
        to: str(f.to, "/"),
      }))
    : base.featured;
  return { hero, stats, contacts, featured };
}

function mergeContent(base: Content, saved: unknown): Content {
  if (!isObj(saved)) return base;
  const pages: Record<string, PageContent> = { ...base.pages };
  if (isObj(saved.pages)) {
    for (const [path, raw] of Object.entries(
      saved.pages as Record<string, unknown>,
    )) {
      pages[path] = normalizePage(raw, base.pages[path], path);
    }
  }
  return {
    version: base.version,
    updatedAt: str(saved.updatedAt, base.updatedAt),
    pages,
    site: normalizeSite(saved.site, base.site),
  };
}

/* ------------------------------------------------------------------ */
/*  Состояние                                                         */
/* ------------------------------------------------------------------ */

function readToken(): string {
  try {
    if (typeof localStorage === "undefined") return "";
    return localStorage.getItem(TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Мгновенный рендер из кэша; сервер затем уточнит данные */
function readCache(): { content: Content; rev: number } {
  const base = defaults();
  try {
    if (typeof localStorage === "undefined") return { content: base, rev: 0 };
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { content: base, rev: 0 };
    const parsed = JSON.parse(raw);
    return {
      content: mergeContent(base, parsed),
      rev: Number(parsed?.rev) || 0,
    };
  } catch {
    return { content: base, rev: 0 };
  }
}

const boot = readCache();

let state: Content = boot.content;
let rev = boot.rev;
let etag = "";
let ready = false;
let token = readToken();

let saveState: SaveState = { status: "idle", error: "", online: true };

const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setSaveState(next: Partial<SaveState>) {
  const merged = { ...saveState, ...next };
  if (
    merged.status === saveState.status &&
    merged.error === saveState.error &&
    merged.online === saveState.online
  ) {
    return;
  }
  saveState = merged;
  emit();
}

function cacheLocal(content: Content, contentRev: number) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ ...content, rev: contentRev }),
    );
  } catch {
    /* кэш не критичен: контент всё равно придёт с сервера */
  }
}

export function getContent(): Content {
  return state;
}

/* ------------------------------------------------------------------ */
/*  Хуки                                                              */
/* ------------------------------------------------------------------ */

export function useContent(): Content {
  return useSyncExternalStore(subscribe, getContent, getContent);
}

export function usePage(path: string): PageContent | undefined {
  return useContent().pages[path];
}

export function useSite(): SiteContent {
  return useContent().site;
}

/**
 * Короткое название раздела для меню, футера и карточек.
 * Берётся из контента, если оно там задано, иначе — из sitemap.
 */
export function useNavLabel(): (path: string, fallback: string) => string {
  const { pages } = useContent();
  return (path, fallback) => pages[path]?.nav || fallback;
}

export function getSaveState(): SaveState {
  return saveState;
}

/** Статус сохранения: saving / saved / error / conflict / unauthorized */
export function useSaveState(): SaveState {
  return useSyncExternalStore(subscribe, getSaveState, getSaveState);
}

function getReady(): boolean {
  return ready;
}

/** Получен ли ответ сервера (для индикатора загрузки) */
export function useReady(): boolean {
  return useSyncExternalStore(subscribe, getReady, getReady);
}

export function getToken(): string {
  return token;
}

function getIsAdmin(): boolean {
  return !!token;
}

/** Авторизован ли администратор */
export function useIsAdmin(): boolean {
  return useSyncExternalStore(subscribe, getIsAdmin, getIsAdmin);
}

/* ------------------------------------------------------------------ */
/*  Сервер: чтение                                                    */
/* ------------------------------------------------------------------ */

async function refresh(force = false): Promise<Result> {
  try {
    const res = await fetch(API, {
      headers: {
        Accept: "application/json",
        ...(!force && etag ? { "If-None-Match": etag } : {}),
      },
      cache: "no-store",
    });

    if (res.status === 204) {
      // на сервере ещё нет сохранённого контента — работают значения по умолчанию
      state = defaults();
      rev = 0;
      etag = "";
      ready = true;
      setSaveState({ online: true });
      cacheLocal(state, rev);
      emit();
      return { ok: true };
    }

    if (!res.ok) {
      ready = true;
      setSaveState({
        online: false,
        error: `Сервер контента ответил ${res.status}`,
      });
      emit();
      return { ok: false, error: `Сервер контента ответил ${res.status}` };
    }

    const data = await res.json();
    state = mergeContent(defaults(), data);
    rev = Number(data?.rev) || 0;
    etag = res.headers.get("ETag") || "";
    ready = true;
    saveState = { ...saveState, online: true };
    cacheLocal(state, rev);
    emit();
    return { ok: true };
  } catch {
    ready = true;
    saveState = { ...saveState, online: false };
    emit();
    return { ok: false, error: "Нет связи с сервером контента" };
  }
}

/** Перечитать контент с сервера (например, после сброса или конфликта) */
export function reloadFromServer(): Promise<Result> {
  return refresh(true);
}

/* ------------------------------------------------------------------ */
/*  Авторизация                                                       */
/* ------------------------------------------------------------------ */

export async function login(password: string): Promise<Result> {
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.status === 401) return { ok: false, error: "Неверный пароль" };
    if (!res.ok) return { ok: false, error: `Сервер ответил ${res.status}` };

    const data = await res.json();
    if (!data?.token) return { ok: false, error: "Сервер не выдал токен" };

    token = String(data.token);
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* приватный режим — токен живёт до перезагрузки */
    }
    saveState = { status: "idle", error: "", online: true };
    emit();
    return { ok: true };
  } catch {
    return { ok: false, error: "Сервер недоступен. Запустите сервер: npm start" };
  }
}

export function logout() {
  token = "";
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* игнорируем */
  }
  emit();
}

/* ------------------------------------------------------------------ */
/*  Сервер: запись                                                    */
/* ------------------------------------------------------------------ */

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let pendingSave: Content | null = null;
let saveInFlight = false;

function queueSave(next: Content) {
  pendingSave = next;
  if (saveTimer !== undefined) return;
  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    void flushSave();
  }, 500);
}

async function flushSave(): Promise<void> {
  if (saveInFlight || !pendingSave) return;

  const doc = pendingSave;
  pendingSave = null;

  if (!token) {
    setSaveState({ status: "unauthorized", error: "Нужен вход администратора" });
    return;
  }

  saveInFlight = true;
  setSaveState({ status: "saving", error: "" });

  try {
    const res = await fetch(API, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rev, doc }),
    });

    if (res.status === 401) {
      token = "";
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        /* игнорируем */
      }
      saveInFlight = false;
      saveState = {
        status: "unauthorized",
        error: "Сессия истекла — войдите заново",
        online: true,
      };
      emit();
      return;
    }

    if (res.status === 409) {
      const data = await res.json().catch(() => null);
      if (data?.doc) {
        state = mergeContent(defaults(), data.doc);
        rev = Number(data.rev) || 0;
        cacheLocal(state, rev);
      }
      saveInFlight = false;
      saveState = {
        status: "conflict",
        error:
          "Контент изменён другим администратором. Загружена свежая версия — повторите правку.",
        online: true,
      };
      emit();
      return;
    }

    if (!res.ok) {
      saveInFlight = false;
      // правку не потеряли — вернём в очередь на повтор
      pendingSave = pendingSave ?? doc;
      setSaveState({
        status: "error",
        error: `Не удалось сохранить: сервер ответил ${res.status}`,
        online: true,
      });
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (typeof data?.rev === "number") rev = data.rev;
    cacheLocal(state, rev);
    saveInFlight = false;
    saveState = { status: "saved", error: "", online: true };
    emit();
  } catch {
    saveInFlight = false;
    pendingSave = pendingSave ?? doc;
    saveState = {
      status: "error",
      error: "Нет связи с сервером — правка не сохранена, повторим автоматически.",
      online: false,
    };
    emit();
  }
}

/** Повторить сохранение вручную (кнопка «Повторить» в админке) */
export function retrySave(): Promise<void> {
  if (!pendingSave) pendingSave = state;
  return flushSave();
}

/* ------------------------------------------------------------------ */
/*  Действия                                                          */
/* ------------------------------------------------------------------ */

function stamp(): string {
  return new Date().toISOString();
}

function commit(next: Content): Result {
  if (!token) {
    return { ok: false, error: "Нужен вход администратора" };
  }
  state = next;
  cacheLocal(state, rev);
  emit();
  queueSave(next);
  return { ok: true };
}

export function patchPage(path: string, patch: Partial<PageContent>): Result {
  const current = state.pages[path];
  const base: PageContent = current ?? {
    title: patch.title ?? path,
    blocks: [],
  };
  return commit({
    ...state,
    updatedAt: stamp(),
    pages: { ...state.pages, [path]: { ...base, ...patch } },
  });
}

export function createPage(path: string, title: string): Result {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (state.pages[clean])
    return { ok: false, error: "Страница с таким адресом уже существует" };
  return patchPage(clean, {
    title: title || clean,
    nav: title || clean,
    h1: title || clean,
    blocks: [],
  });
}

export function deletePage(path: string): Result {
  const pages = { ...state.pages };
  delete pages[path];
  return commit({ ...state, updatedAt: stamp(), pages });
}

export function resetPage(path: string): Result {
  const fresh = defaultPages()[path];
  if (!fresh)
    return { ok: false, error: "Для этой страницы нет исходных данных" };
  return patchPage(path, fresh);
}

export function resetAll(): Result {
  return commit({ ...defaults(), updatedAt: stamp() });
}

export function patchSite(patch: Partial<SiteContent>): Result {
  return commit({
    ...state,
    updatedAt: stamp(),
    site: { ...state.site, ...patch },
  });
}

export function exportContent(): string {
  return JSON.stringify(
    {
      version: state.version,
      updatedAt: state.updatedAt,
      pages: state.pages,
      site: state.site,
    },
    null,
    2,
  );
}

export function importContent(json: string): Result {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: "Файл не является корректным JSON" };
  }
  const payload =
    isObj(parsed) && isObj(parsed.pages) ? parsed : { pages: parsed };
  return commit({ ...mergeContent(defaults(), payload), updatedAt: stamp() });
}

/** tel:-ссылка из произвольного формата телефона */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/* ------------------------------------------------------------------ */
/*  Автообновление: все посетители видят актуальный контент           */
/* ------------------------------------------------------------------ */

function startSync() {
  if (typeof window === "undefined" || typeof fetch === "undefined") return;

  void refresh();

  window.setInterval(() => {
    if (typeof document !== "undefined" && document.hidden) return;
    void refresh();
  }, POLL_INTERVAL_MS);

  // при возврате на вкладку — сразу подтянуть свежий контент
  window.addEventListener("focus", () => void refresh());
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) void refresh();
    });
  }
  window.addEventListener("online", () => void refresh());
}

startSync();
