import { useState } from "react";
import type { FeaturedCard, Result } from "./store";
import { patchSite, useSite } from "./store";
import ImageField from "./ImageField";
import { Banner, Card, Hint, Label, btnIcon, btnPrimary, field } from "./ui";

export default function SiteEditor() {
  const site = useSite();
  const [message, setMessage] = useState<Result | null>(null);

  const save = (patch: Parameters<typeof patchSite>[0]) => {
    const res = patchSite(patch);
    setMessage(res.ok ? { ok: true } : res);
  };

  const updateStat = (i: number, patch: Partial<{ value: string; label: string }>) =>
    save({ stats: site.stats.map((s, n) => (n === i ? { ...s, ...patch } : s)) });

  const updateFeatured = (i: number, patch: Partial<FeaturedCard>) =>
    save({ featured: site.featured.map((f, n) => (n === i ? { ...f, ...patch } : f)) });

  return (
    <div className="space-y-5">
      {message && <Banner tone={message.ok ? "success" : "error"}>{message.ok ? "Изменения сохранены" : message.error}</Banner>}

      <Card title="Главный экран (Hero)">
        <div className="space-y-4">
          <div>
            <Label>Бейдж над заголовком</Label>
            <input className={field} value={site.hero.badge} onChange={(e) => save({ hero: { ...site.hero, badge: e.target.value } })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Заголовок (первая часть)</Label>
              <input className={field} value={site.hero.title} onChange={(e) => save({ hero: { ...site.hero, title: e.target.value } })} />
            </div>
            <div>
              <Label>Акцентное слово (градиент)</Label>
              <input className={field} value={site.hero.accent} onChange={(e) => save({ hero: { ...site.hero, accent: e.target.value } })} />
            </div>
          </div>
          <div>
            <Label>Описание</Label>
            <textarea className={`${field} min-h-[70px]`} value={site.hero.subtitle} onChange={(e) => save({ hero: { ...site.hero, subtitle: e.target.value } })} />
          </div>
          <ImageField
            label="Фоновое изображение главного экрана"
            value={site.hero.image}
            onChange={(image) => save({ hero: { ...site.hero, image } })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Основная кнопка</Label>
              <input className={field} value={site.hero.primaryCta} onChange={(e) => save({ hero: { ...site.hero, primaryCta: e.target.value } })} />
            </div>
            <div>
              <Label>Вторая кнопка</Label>
              <input className={field} value={site.hero.secondaryCta} onChange={(e) => save({ hero: { ...site.hero, secondaryCta: e.target.value } })} />
            </div>
          </div>
        </div>
      </Card>

      <Card title="Цифры на главной">
        <div className="grid gap-3 sm:grid-cols-2">
          {site.stats.map((s, i) => (
            <div key={i} className="flex items-start gap-2 rounded-xl border border-white/10 p-3">
              <div className="min-w-0 flex-1 space-y-2">
                <input className={field} value={s.value} placeholder="Значение" onChange={(e) => updateStat(i, { value: e.target.value })} />
                <input className={field} value={s.label} placeholder="Подпись" onChange={(e) => updateStat(i, { label: e.target.value })} />
              </div>
              <button
                className={btnIcon}
                title="Удалить"
                onClick={() => save({ stats: site.stats.filter((_, n) => n !== i) })}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          className={`${btnPrimary} mt-4`}
          onClick={() => save({ stats: [...site.stats, { value: "", label: "" }] })}
        >
          + Добавить цифру
        </button>
      </Card>

      <Card title="Контакты">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Телефон</Label>
            <input className={field} value={site.contacts.phone} onChange={(e) => save({ contacts: { ...site.contacts, phone: e.target.value } })} />
          </div>
          <div>
            <Label>E-mail</Label>
            <input className={field} value={site.contacts.email} onChange={(e) => save({ contacts: { ...site.contacts, email: e.target.value } })} />
          </div>
          <div className="sm:col-span-2">
            <Label>Адрес производства</Label>
            <input className={field} value={site.contacts.address} onChange={(e) => save({ contacts: { ...site.contacts, address: e.target.value } })} />
          </div>
        </div>
        <Hint>Контакты используются в шапке, футере и на странице «Контакты».</Hint>
      </Card>

      <Card title="Карточки продукции на главной">
        <div className="space-y-4">
          {site.featured.map((f, i) => (
            <div key={i} className="rounded-xl border border-white/10 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Карточка {i + 1}</span>
                <button className={btnIcon} title="Удалить" onClick={() => save({ featured: site.featured.filter((_, n) => n !== i) })}>
                  ✕
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Заголовок</Label>
                    <input className={field} value={f.title} onChange={(e) => updateFeatured(i, { title: e.target.value })} />
                  </div>
                  <div>
                    <Label>Ссылка</Label>
                    <input className={field} value={f.to} onChange={(e) => updateFeatured(i, { to: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label>Описание</Label>
                  <input className={field} value={f.text} onChange={(e) => updateFeatured(i, { text: e.target.value })} />
                </div>
                <ImageField label="Изображение" value={f.img} onChange={(img) => updateFeatured(i, { img })} />
              </div>
            </div>
          ))}
        </div>
        <button
          className={`${btnPrimary} mt-4`}
          onClick={() => save({ featured: [...site.featured, { title: "Новая карточка", text: "", img: "", to: "/" }] })}
        >
          + Добавить карточку
        </button>
      </Card>
    </div>
  );
}
