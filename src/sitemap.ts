import hero from "./assets/hero.jpg";
import workshop from "./assets/workshop.jpg";
import neon from "./assets/neon.jpg";
import lightbox from "./assets/lightbox.jpg";

export interface Node {
  path: string;
  label: string;
  desc?: string;
  img?: string;
  external?: boolean;
  children?: Node[];
}

const L = "/products/light-letters";
const P = "/products/light-panels";

export const menu: Node[] = [
  {
    path: "/products",
    label: "Продукция",
    desc: "Световые буквы, панели, стелы, короба, печать и интерьерная реклама.",
    children: [
      {
        path: L,
        label: "Световые буквы",
        desc: "Объёмные буквы с любым видом подсветки.",
        img: hero,
        children: [
          { path: `${L}/letters-with-front-illumination`, label: "Буквы с лицевой подсветкой", desc: "Свет проходит через акриловое лицо — классика для вывесок." },
          { path: `${L}/the-letters-day-night`, label: "Буквы ДЕНЬ-НОЧЬ", desc: "Днём один цвет, ночью — другой." },
          { path: `${L}/letters-with-front-and-side-illumination`, label: "Буквы с лицевой и торцевой подсветкой", desc: "Светятся и лицо, и боковые грани." },
          { path: `${L}/letters-with-an-end-light`, label: "Буквы с торцевой подсветкой", desc: "Свет идёт по торцам букв." },
          { path: `${L}/illuminated-letters-outline`, label: "Буквы с подсветкой контражур", desc: "Мягкое свечение за буквами — эффект парения." },
          { path: `${L}/letters-with-front-illumination-and-backlighting`, label: "Буквы с лицевой подсветкой и контражур", desc: "Комбинация лицевой подсветки и свечения за буквой." },
          { path: `${L}/letters-with-open-leds`, label: "Буквы с открытыми светодиодами", desc: "Яркие точки света и выразительная фактура." },
          { path: `${L}/pseudo-volume-letters`, label: "Псевдо-объёмные буквы", desc: "Бюджетная альтернатива с эффектом объёма." },
          { path: `${L}/non-illuminated-pvc-letters`, label: "Буквы без подсветки из ПВХ", desc: "Лёгкие и недорогие буквы для любых поверхностей." },
        ],
      },
      {
        path: P,
        label: "Тонкие световые панели",
        desc: "Фреймлайты, кристалайты и акрилайты.",
        img: lightbox,
        children: [
          { path: `${P}/framelight`, label: "Фреймлайты", desc: "Тонкие панели в рамке со сменным изображением." },
          { path: `${P}/cristalight`, label: "Кристалайты", desc: "Стеклянные панели с эффектом глубины." },
          { path: `${P}/circris`, label: "Круглые кристалайты", desc: "Круглые световые панели для витрин и интерьеров." },
          { path: `${P}/akrilight`, label: "Акрилайты", desc: "Акриловые панели с равномерным светом." },
        ],
      },
      { path: "/stainless-steel-letters", label: "Буквы из нержавеющей стали", desc: "Премиальный металл и долговечность.", img: hero },
      { path: "/large-format-printing", label: "Широкоформатная печать", desc: "Баннеры, плёнка, холсты, плоттерная резка.", img: workshop },
      { path: "/steles-and-pylons", label: "Стелы и пилоны", desc: "Под ключ: от проекта до монтажа.", img: lightbox },
      { path: "/light-boxes", label: "Световые короба", desc: "Тонкие лайтбоксы для фасадов и интерьеров.", img: lightbox },
      { path: "/brackets", label: "Панель-кронштейны", desc: "Двусторонние консоли для улицы.", img: lightbox },
      { path: "/interior-advertising-design", label: "Интерьерная реклама", desc: "Оформление офисов, магазинов и торговых центров.", img: workshop },
      { path: "/poligraphia", label: "Полиграфия", desc: "Визитки, буклеты, наклейки и многое другое.", img: workshop },
      { path: "/tables", label: "Стенды и таблички", desc: "Фасадные, адресные, офисные таблички.", img: workshop },
    ],
  },
  {
    path: "/services",
    label: "Услуги",
    desc: "Дизайн, согласование, монтаж и другие услуги — всё для вашей рекламы.",
    children: [
      { path: "/services/design", label: "Дизайн", desc: "Дизайн-проекты вывесок и фасадов.", img: workshop },
      { path: "/services/fencing-banners", label: "Ограждения", desc: "Ограждения с баннерами для строек и улиц.", img: lightbox },
      { path: "/services/roof-advertising-structures", label: "Крышные установки", desc: "Крышные рекламные конструкции.", img: hero },
      { path: "/autobranding", label: "Автобрендирование", desc: "Оклейка и брендирование транспорта.", img: workshop },
      { path: "/agreement", label: "Согласование", desc: "Получение разрешения на размещение рекламы.", img: workshop },
      { path: "/delivery", label: "Монтаж и доставка", desc: "Условия доставки и монтажа.", img: lightbox },
    ],
  },
  {
    path: "/portfolio",
    label: "Портфолио",
    desc: "Наши работы по направлениям.",
    children: [
      { path: "/portfolio/light-letters", label: "Световые буквы", img: hero },
      { path: "/portfolio/neon", label: "Неоновая реклама", img: neon },
      { path: "/portfolio/light-box", label: "Световые короба", img: lightbox },
    ],
  },
  { path: "/about", label: "О компании" },
  { path: "/contact", label: "Контакты" },
];

export const footerLinks: Node[] = [
  { path: "/standard", label: "Тех. требования к макетам" },
  { path: "/delivery", label: "Условия доставки и монтажа" },
  { path: "/guarantee", label: "Гарантия" },
  { path: "/finance", label: "Реквизиты" },
  { path: "/remont_vyvesok", label: "Ремонт вывесок" },
  { path: "/privacy", label: "Политика конфиденциальности" },
];

export const extraPages: Node[] = [...footerLinks];

export const sisters = [
  { name: "LaBukva", site: "labukva.ru", url: "https://labukva.ru", text: "Световые буквы и рекламные конструкции" },
  { name: "LaNeon", site: "laneon.ru", url: "https://laneon.ru", text: "Неоновые вывески" },
  { name: "LaHolst", site: "laholst.ru", url: "https://laholst.ru", text: "Картины на холсте" },
];

export const images = [hero, workshop, neon, lightbox];

export function flatten(nodes: Node[] = menu, acc: Node[] = []): Node[] {
  for (const n of nodes) {
    acc.push(n);
    if (n.children) flatten(n.children, acc);
  }
  return acc;
}

export const allNodes = [...flatten(), ...extraPages];

export function findNode(path: string) {
  return allNodes.find((n) => n.path === path);
}

export function trail(path: string, nodes: Node[] = menu, parents: Node[] = []): Node[] | null {
  for (const n of nodes) {
    if (n.path === path) return [...parents, n];
    if (n.children) {
      const t = trail(path, n.children, [...parents, n]);
      if (t) return t;
    }
  }
  return null;
}

export function parentOf(path: string) {
  const t = trail(path);
  return t && t.length > 1 ? t[t.length - 2] : null;
}

export function imageFor(path: string, node?: Node) {
  if (node?.img) return node.img;
  const p = parentOf(path);
  if (p?.img) return p.img;
  let h = 0;
  for (const c of path) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return images[h % images.length];
}
