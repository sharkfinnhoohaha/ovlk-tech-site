import { useCallback } from "react";
import { Router, useRouter } from "./router.jsx";
import { isKnown, routeFor } from "./routes.jsx";
import { SITE } from "./content/site.js";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import { useReveal } from "./components/ui.jsx";

function setMeta(path) {
  const r = routeFor(path);
  document.title = r.title;
  const url = SITE.origin + (path === "/" ? "/" : path);
  const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val); };
  set('meta[name="description"]', "content", r.description);
  set('meta[property="og:title"]', "content", r.title);
  set('meta[property="og:description"]', "content", r.description);
  set('meta[property="og:url"]', "content", url);
  set('link[rel="canonical"]', "href", url);
  const live = document.getElementById("route-announcer");
  if (live) live.textContent = r.title;
}

function Shell() {
  const { path } = useRouter();
  const { Page } = routeFor(path);
  useReveal(path);
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1} key={path} className="page">
        <Page />
      </main>
      <Footer />
      <p id="route-announcer" className="sr-only" aria-live="polite" aria-atomic="true" />
    </>
  );
}

export default function App({ path }) {
  const onNavigated = useCallback((p) => setMeta(p), []);
  return (
    <Router initialPath={path} isKnown={isKnown} onNavigated={onNavigated}>
      <Shell />
    </Router>
  );
}
