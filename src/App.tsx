import { useEffect } from "react";
import {
  HashRouter,
  Link,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Designer from "./components/Designer";
import Products from "./components/Products";
import Services from "./components/Services";
import About from "./components/About";
import OrderForm from "./components/OrderForm";
import PageHero from "./components/PageHero";
import ContentPage from "./pages/ContentPage";
import Portfolio from "./pages/Portfolio";
import Contact from "./pages/Contact";
import Admin from "./cms/Admin";
import { allNodes, images } from "./sitemap";
import { useContent, usePage } from "./cms/store";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout() {
  return (
    <div className="bg-zinc-950 font-sans text-zinc-200 antialiased">
      <ScrollToTop />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/** Любой адрес, для которого есть контент, рендерим как контентную страницу */
function Fallback() {
  const { pathname } = useLocation();
  const content = useContent();
  if (content.pages[pathname]) return <ContentPage path={pathname} />;
  return <NotFound />;
}

function Home() {
  return (
    <>
      <Hero />
      <Products />
      <Designer />
      <Services />
      <About />
      <OrderForm />
    </>
  );
}

function DesignerPage() {
  const page = usePage("/designer");
  return (
    <>
      <PageHero
        title={page?.h1 || "Конструктор вывески"}
        path="/designer"
        image={page?.image || images[0]}
        lead={
          page?.lead ||
          "Подберите тип подсветки и цвет, посмотрите вывеску днём и ночью."
        }
      />
      <Designer bare />
      <OrderForm calc />
    </>
  );
}

function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center px-5 pt-24 text-center">
      <div className="text-8xl font-black text-amber-400 [text-shadow:0_0_40px_rgba(251,191,36,.6)]">
        404
      </div>
      <p className="mt-4 text-xl text-zinc-300">Такой страницы нет</p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-amber-400 px-8 py-3 font-bold text-zinc-950"
      >
        На главную
      </Link>
    </section>
  );
}

const contentPaths = Array.from(
  new Set([...allNodes.map((n) => n.path)]),
).filter(
  (p) => !p.startsWith("/portfolio") && p !== "/contact" && p !== "/designer",
);

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="designer" element={<DesignerPage />} />
          <Route path="contact" element={<Contact />} />
          <Route path="admin" element={<Admin />} />
          <Route path="portfolio" element={<Portfolio path="/portfolio" />} />
          <Route
            path="portfolio/light-letters"
            element={<Portfolio path="/portfolio/light-letters" />}
          />
          <Route
            path="portfolio/neon"
            element={<Portfolio path="/portfolio/neon" />}
          />
          <Route
            path="portfolio/light-box"
            element={<Portfolio path="/portfolio/light-box" />}
          />
          {contentPaths.map((p) => (
            <Route
              key={p}
              path={p.slice(1)}
              element={<ContentPage path={p} />}
            />
          ))}
          <Route path="*" element={<Fallback />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
