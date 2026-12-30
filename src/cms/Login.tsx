import { useState } from "react";
import { login } from "./store";
import { Banner, btnPrimary, field, Label, Hint } from "./ui";

export default function Login() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const res = await login(password);
    setBusy(false);
    if (!res.ok) setError(res.error ?? "Не удалось войти");
    else setPassword("");
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-zinc-950 px-5 pt-24">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/60 p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
          Панель управления
        </p>
        <h1 className="mt-2 text-2xl font-black text-white">Вход для администратора</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Правки контента сразу видны всем посетителям сайта.
        </p>

        <div className="mt-6">
          <Label>Пароль администратора</Label>
          <input
            className={field}
            type="password"
            autoComplete="current-password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Введите пароль"
          />
          <Hint>
            Пароль задаётся переменной окружения ADMIN_PASSWORD при запуске сервера. Если она не задана,
            пароль печатается в консоль сервера при старте.
          </Hint>
        </div>

        {error && (
          <div className="mt-4">
            <Banner tone="error">{error}</Banner>
          </div>
        )}

        <button
          type="submit"
          className={`${btnPrimary} mt-6 w-full py-3.5`}
          disabled={busy || !password}
        >
          {busy ? "Проверяем…" : "Войти"}
        </button>
      </form>
    </div>
  );
}
