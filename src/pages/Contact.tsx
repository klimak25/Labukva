import PageHero from "../components/PageHero";
import OrderForm from "../components/OrderForm";
import { images } from "../sitemap";
import { telHref, usePage, useSite } from "../cms/store";

export default function Contact() {
  const page = usePage("/contact");
  const { contacts } = useSite();
  const cards = [
    {
      icon: "📞",
      title: "Телефон",
      value: contacts.phone,
      href: telHref(contacts.phone),
    },
    {
      icon: "✉️",
      title: "E-mail",
      value: contacts.email,
      href: `mailto:${contacts.email}`,
    },
    {
      icon: "📍",
      title: "Адрес производства",
      value: contacts.address,
      href: "#",
    },
  ];

  return (
    <>
      <PageHero
        title={page?.h1 || "Свяжитесь с нами"}
        path="/contact"
        image={page?.image || images[1]}
        lead={
          page?.lead ||
          "Звоните, пишите в мессенджеры или оставьте заявку — ответим в течение 15 минут."
        }
      />
      <section className="bg-zinc-950 py-14">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 md:grid-cols-3">
          {cards.map((c) => (
            <a
              key={c.title}
              href={c.href}
              className="rounded-3xl border border-white/10 bg-zinc-900/60 p-7 transition hover:border-amber-400/50"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/10 text-2xl">
                {c.icon}
              </div>
              <div className="mt-4 text-sm text-zinc-500">{c.title}</div>
              <div className="mt-1 text-lg font-bold text-white">{c.value}</div>
            </a>
          ))}
        </div>
        <div className="mx-auto mt-5 flex max-w-7xl flex-wrap gap-3 px-5">
          {["LaBukva в Telegram", "LaBukva в WhatsApp", "LaBukva в Max"].map(
            (s) => (
              <a
                key={s}
                href={telHref(contacts.phone)}
                className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-zinc-300 transition hover:border-amber-400 hover:text-amber-400"
              >
                {s}
              </a>
            ),
          )}
        </div>
      </section>
      <OrderForm />
    </>
  );
}
