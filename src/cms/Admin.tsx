import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  PORTFOLIO_PREFIX,
  SPECIAL_PATHS,
  createPage,
  deletePage,
  exportContent,
  importContent,
  logout,
  reloadFromServer,
  resetAll,
  retrySave,
  useContent,
  useIsAdmin,
  useSaveState,
} from "./store";
import { allNodes } from "../sitemap";
import Login from "./Login";
import PageEditor from "./PageEditor";
import SiteEditor from "./SiteEditor";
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

interface Entry {
  path: string;
  label: string;
  group: string;
  editableBlocks: boolean;
}

function buildEntries(
  pages: Record<string, { title: string; nav?: string; h1?: string }>,
): Entry[] {
  const entries: Entry[] = [];

  for (const node of allNodes) {
    if (node.path === PORTFOLIO_PREFIX) continue;
    const special = SPECIAL_PATHS.includes(node.path);
    entries.push({
      path: node.path,
      label: pages[node.path]?.nav || node.label,
      group: node.path.startsWith(PORTFOLIO_PREFIX)
        ? "Портфолио"
        : "Страницы сайта",
      editableBlocks: !special && !node.path.startsWith(PORTFOLIO_PREFIX),
    });
  }

  // страницы, которых нет в меню, но они есть в контенте
  for (const [path, page] of Object.entries(pages)) {
    if (entries.some((e) => e.path === path)) continue;
    if (path === PORTFOLIO_PREFIX) continue;
    entries.push({
      path,
      label: page.nav || page.h1 || page.title || path,
      group: "Прочие страницы",
      editableBlocks:
        !SPECIAL_PATHS.includes(path) && !path.startsWith(PORTFOLIO_PREFIX),
    });
  }

  return entries;
}

export default function Admin() {
  const isAdmin = useIsAdmin();

  if (!isAdmin) return <Login />;
  return <AdminPanel />;
}

/** Показывает, доехала ли правка до сервера, и даёт повторить/перечитать */
function SaveIndicator() {
  const { status, error, online } = useSaveState();

  const styles: Record<string, string> = {
    idle: "border-white/10 bg-white/5 text-zinc-400",
    saving: "border-amber-400/40 bg-amber-400/10 text-amber-300",
    saved: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    error: "border-red-500/40 bg-red-500/10 text-red-300",
    conflict: "border-red-500/40 bg-red-500/10 text-red-300",
    unauthorized: "border-red-500/40 bg-red-500/10 text-red-300",
  };
  const labels: Record<string, string> = {
    idle: online ? "Готово к правкам" : "Нет связи с сервером",
    saving: "Сохраняем…",
    saved: "Сохранено на сервере",
    error: "Не сохранено",
    conflict: "Конфликт версий",
    unauthorized: "Нужен вход",
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${styles[status] ?? styles.idle}`}
      >
        {labels[status] ?? labels.idle}
      </span>
      {(status === "error" || status === "conflict") && (
        <button className={btnGhost} onClick={() => void retrySave()}>
          Повторить
        </button>
      )}
      {status === "conflict" && (
        <button className={btnGhost} onClick={() => void reloadFromServer()}>
          Загрузить с сервера
        </button>
      )}
      {error && <span className="text-xs text-red-300">{error}</span>}
    </div>
  );
}

function AdminPanel() {
  const content = useContent();
  const entries = useMemo(() => buildEntries(content.pages), [content.pages]);
  const [tab, setTab] = useState<"pages" | "site" | "data">("pages");
  const [selected, setSelected] = useState<string>("/products/light-letters");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState<{
    tone: "error" | "success";
    text: string;
  } | null>(null);
  const [newPath, setNewPath] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const groups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const visible = entries.filter(
      (e) =>
        !q ||
        e.label.toLowerCase().includes(q) ||
        e.path.toLowerCase().includes(q),
    );
    const map = new Map<string, Entry[]>();
    for (const e of visible) {
      if (!map.has(e.group)) map.set(e.group, []);
      map.get(e.group)!.push(e);
    }
    return Array.from(map.entries());
  }, [entries, filter]);

  const selectedEntry = entries.find((e) => e.path === selected);

  const doExport = () => {
    const blob = new Blob([exportContent()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `labukva-content-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doImport = async (file?: File) => {
    if (!file) return;
    const res = importContent(await file.text());
    setMessage(
      res.ok
        ? { tone: "success", text: "Контент импортирован" }
        : { tone: "error", text: res.error ?? "Ошибка импорта" },
    );
  };

  return (
    <div className="min-h-screen bg-zinc-950 pt-24 lg:pt-28">
      <div className="mx-auto max-w-7xl px-5 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
              Панель управления
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Управление контентом
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Меняйте тексты, изображения и цены прямо здесь — изменения сразу
              попадают на сайт.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(["pages", "site", "data"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                  tab === t
                    ? "bg-amber-400 text-zinc-950"
                    : "border border-white/10 text-zinc-300 hover:border-amber-400"
                }`}
              >
                {t === "pages"
                  ? "Страницы"
                  : t === "site"
                    ? "Главная и контакты"
                    : "Данные"}
              </button>
            ))}
            <button
              onClick={logout}
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-zinc-400 transition hover:border-red-500/60 hover:text-red-400"
            >
              Выйти
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <SaveIndicator />
          <span className="text-xs text-zinc-600">
            Правки сохраняются на сервер и появляются у всех посетителей.
          </span>
        </div>

        {message && (
          <div className="mt-6">
            <Banner tone={message.tone}>{message.text}</Banner>
          </div>
        )}

        {tab === "pages" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-9rem)] lg:self-start lg:overflow-y-auto">
              <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                <input
                  className={field}
                  placeholder="Поиск страницы…"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
                <div className="mt-4 space-y-5">
                  {groups.map(([group, list]) => (
                    <div key={group}>
                      <div className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                        {group}
                      </div>
                      <div className="space-y-1">
                        {list.map((e) => (
                          <button
                            key={e.path}
                            onClick={() => setSelected(e.path)}
                            className={`block w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                              selected === e.path
                                ? "bg-amber-400 font-semibold text-zinc-950"
                                : "text-zinc-300 hover:bg-white/5 hover:text-amber-400"
                            }`}
                          >
                            <span className="block truncate">{e.label}</span>
                            <span
                              className={`block truncate text-[11px] ${selected === e.path ? "text-zinc-800" : "text-zinc-600"}`}
                            >
                              {e.path}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {groups.length === 0 && <Hint>Ничего не найдено.</Hint>}
                </div>
              </div>

              <Card title="Новая страница">
                <div className="space-y-3">
                  <div>
                    <Label>Адрес</Label>
                    <input
                      className={field}
                      placeholder="/new-page"
                      value={newPath}
                      onChange={(e) => setNewPath(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Заголовок</Label>
                    <input
                      className={field}
                      placeholder="О новой странице"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                    />
                  </div>
                  <button
                    className={btnPrimary}
                    disabled={!newPath.trim()}
                    onClick={() => {
                      const res = createPage(newPath.trim(), newTitle.trim());
                      if (res.ok) {
                        setSelected(
                          newPath.startsWith("/") ? newPath : `/${newPath}`,
                        );
                        setNewPath("");
                        setNewTitle("");
                        setMessage({
                          tone: "success",
                          text: "Страница создана",
                        });
                      } else {
                        setMessage({
                          tone: "error",
                          text: res.error ?? "Ошибка",
                        });
                      }
                    }}
                  >
                    Создать
                  </button>
                  <Hint>
                    Новая страница доступна по адресу /#/ваш-адрес и попадает в
                    общий список.
                  </Hint>
                </div>
              </Card>
            </aside>

            <div className="min-w-0 space-y-5">
              {selectedEntry && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
                  <div className="min-w-0">
                    <div className="truncate text-lg font-bold text-white">
                      {selectedEntry.label}
                    </div>
                    <div className="truncate text-sm text-zinc-500">
                      {selectedEntry.path}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link to={selectedEntry.path} className={btnGhost}>
                      Открыть страницу →
                    </Link>
                    {selectedEntry.group !== "Страницы сайта" && (
                      <button
                        className={btnDanger}
                        onClick={() => {
                          const res = deletePage(selectedEntry.path);
                          if (res.ok) {
                            setSelected("/products/light-letters");
                            setMessage({
                              tone: "success",
                              text: "Страница удалена из контента",
                            });
                          } else {
                            setMessage({
                              tone: "error",
                              text: res.error ?? "Ошибка",
                            });
                          }
                        }}
                      >
                        Удалить страницу
                      </button>
                    )}
                  </div>
                </div>
              )}

              {!selectedEntry?.editableBlocks && selectedEntry && (
                <Banner tone="info">
                  У этой страницы собственная витрина (портфолио / контакты /
                  конструктор) — editable-блоки недоступны, но можно изменить
                  заголовок, подзаголовок и картинку шапки.
                </Banner>
              )}

              <PageEditor path={selected} />
            </div>
          </div>
        )}

        {tab === "site" && (
          <div className="mt-8">
            <SiteEditor />
          </div>
        )}

        {tab === "data" && (
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <Card title="Экспорт и импорт">
              <div className="flex flex-wrap gap-3">
                <button className={btnPrimary} onClick={doExport}>
                  Скачать JSON
                </button>
                <button
                  className={btnGhost}
                  onClick={() => fileRef.current?.click()}
                >
                  Загрузить JSON
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => void doImport(e.target.files?.[0])}
                />
              </div>
              <Hint>
                Экспортируйте контент, чтобы передать его разработчику или
                перенести на другой сервер. Импорт полностью заменяет текущий
                контент.
              </Hint>
            </Card>

            <Card title="Сброс">
              <button
                className={btnDanger}
                onClick={() => {
                  const res = resetAll();
                  setMessage(
                    res.ok
                      ? { tone: "success", text: "Контент сброшен к исходному" }
                      : { tone: "error", text: res.error ?? "Ошибка" },
                  );
                }}
              >
                Сбросить весь контент к исходному
              </button>
              <Hint>
                Вернёт все страницы и настройки к значениям из исходных файлов
                проекта. Сделанные правки будут потеряны.
              </Hint>
            </Card>

            <Card title="Служебное">
              <p className="text-sm text-zinc-400">
                Обновлено:{" "}
                <span className="text-white">
                  {content.updatedAt
                    ? new Date(content.updatedAt).toLocaleString("ru-RU")
                    : "—"}
                </span>
              </p>
              <p className="mt-2 text-sm text-zinc-400">
                Страниц в контенте:{" "}
                <span className="text-white">
                  {Object.keys(content.pages).length}
                </span>
              </p>
              <Hint>
                Контент хранится на сервере в файле server/data/content.json —
                его видят все посетители. Каждая правка сохраняет предыдущую
                версию в server/data/backups. Если интернета нет, копия лежит в
                браузере (localStorage).
              </Hint>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
