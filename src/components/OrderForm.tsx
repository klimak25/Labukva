import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";

const heights = ["до 30 см", "30–50 см", "50–80 см", "80–120 см", "более 120 см"];
const fonts = ["Arial Black", "Montserrat", "Roboto", "Playfair Display", "Свой шрифт (пришлю макет)"];

const input =
  "w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3.5 text-white placeholder-zinc-500 outline-none transition focus:border-amber-400";

export default function OrderForm({
  title = "Заказать звонок",
  subtitle = "Оставьте контакты — перезвоним, обсудим проект и рассчитаем стоимость.",
  calc = false,
  repair = false,
}: {
  title?: string;
  subtitle?: string;
  calc?: boolean;
  repair?: boolean;
}) {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [text, setText] = useState("");
  const [height, setHeight] = useState(heights[1]);
  const [font, setFont] = useState(fonts[0]);
  const [agree, setAgree] = useState(true);
  const [file, setFile] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, "").length < 10 || !agree) return;
    setSent(true);
  };

  return (
    <section className="relative overflow-hidden bg-zinc-950 py-20">
      <div className="absolute left-1/2 top-0 h-96 w-[60rem] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="relative mx-auto max-w-4xl px-5">
        <div className="rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 sm:p-12">
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">{title}</h2>
          <p className="mt-3 text-zinc-400">{subtitle}</p>

          {sent ? (
            <div className="mt-8 rounded-2xl bg-emerald-500/10 p-6 text-emerald-300">
              ✅ Спасибо, {name}! Мы перезвоним вам на {phone} в течение 15 минут в рабочее время.
              {calc && (
                <div className="mt-2 text-sm text-emerald-200/80">
                  Ваш запрос: «{text || "без текста"}», высота {height}, шрифт {font}.
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
              {calc && (
                <>
                  <input className={`${input} sm:col-span-2`} placeholder="Текст вывески" value={text} onChange={(e) => setText(e.target.value)} />
                  <div>
                    <label className="mb-1.5 block text-sm text-zinc-400">Высота букв</label>
                    <select className={input} value={height} onChange={(e) => setHeight(e.target.value)}>
                      {heights.map((h) => (
                        <option key={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm text-zinc-400">Шрифт</label>
                    <select className={input} value={font} onChange={(e) => setFont(e.target.value)}>
                      {fonts.map((h) => (
                        <option key={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {repair && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-white/20 px-4 py-3.5 text-zinc-400 hover:border-amber-400 sm:col-span-2">
                  <span className="truncate">{file || "📎 Прикрепите фото вывески"}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
                </label>
              )}
              <input className={input} placeholder="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} required />
              <input className={input} placeholder="+7 (___) ___-__-__" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" required />
              <label className="flex items-start gap-3 text-sm text-zinc-500 sm:col-span-2">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-amber-400" />
                <span>
                  Я согласен на обработку персональных данных и ознакомлен с{" "}
                  <Link to="/privacy" className="text-amber-400 underline-offset-2 hover:underline">
                    политикой конфиденциальности
                  </Link>
                </span>
              </label>
              <button
                type="submit"
                className="rounded-xl bg-amber-400 py-4 font-bold text-zinc-950 shadow-[0_0_30px_rgba(251,191,36,.35)] transition hover:bg-amber-300 disabled:opacity-50 sm:col-span-2"
                disabled={!agree}
              >
                {calc ? "Отправить расчёт" : "Перезвоните мне"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
