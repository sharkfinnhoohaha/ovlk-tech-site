import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

/* ============================================================
   Router
   ------------------------------------------------------------
   Every route is pre-rendered to its own HTML file at build time,
   so first loads, deep links and search engines all get real
   pages. Once the bundle is running, same-origin link clicks are
   intercepted and swapped in place:

   - View Transitions API where supported (cross-fade + lift,
     shared-element morphs on anything with a view-transition-name),
     plain enter animation everywhere else.
   - Scroll position is saved per history entry and restored on
     back/forward; new pages start at the top (or at #hash).
   - Focus moves to <main> after each navigation and the new title
     is announced, so keyboard and screen-reader users keep their
     place.
   ============================================================ */

const RouterContext = createContext({ path: "/", hash: "", navigate: () => {} });
export const useRouter = () => useContext(RouterContext);

export function normalizePath(p) {
  if (!p) return "/";
  const clean = p.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "").replace(/\/+$/, "");
  return clean || "/";
}

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToHash(hash, smooth) {
  if (!hash) return false;
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY - 84;
  window.scrollTo({ top, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
  return true;
}

// Move keyboard focus to an in-page target (skip link, anchor links)
function focusTarget(hash) {
  let el;
  try { el = document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return; }
  if (!el) return;
  if (!el.hasAttribute("tabindex") && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

export function Router({ initialPath, isKnown, onNavigated, children }) {
  const [loc, setLoc] = useState(() => ({ path: normalizePath(initialPath), hash: "", n: 0 }));
  const locRef = useRef(loc);
  locRef.current = loc;
  const busy = useRef(false);

  const go = useCallback((href, { pop = false, scrollY = 0 } = {}) => {
    const url = new URL(href, window.location.href);
    const path = normalizePath(url.pathname);
    const hash = url.hash;
    const cur = locRef.current;

    // Same page: just move to the anchor (or the top) smoothly.
    if (!pop && path === cur.path) {
      if (hash) {
        history.pushState({ scrollY: window.scrollY }, "", path + url.search + hash);
        scrollToHash(hash, true);
        focusTarget(hash);
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      }
      return;
    }

    if (!pop) {
      // Remember where we were on the page we're leaving
      history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "");
      history.pushState({ scrollY: 0 }, "", path + url.search + hash);
    }

    const commit = () => {
      flushSync(() => setLoc({ path, hash, n: cur.n + 1 }));
      if (pop) window.scrollTo({ top: scrollY || 0, behavior: "instant" });
      else if (!scrollToHash(hash, false)) window.scrollTo({ top: 0, behavior: "instant" });
    };

    const root = document.documentElement;
    root.dataset.navDir = pop ? "back" : "forward";

    if (document.startViewTransition && !reducedMotion() && !busy.current) {
      busy.current = true;
      const vt = document.startViewTransition(commit);
      vt.finished.finally(() => {
        busy.current = false;
        delete root.dataset.navDir;
      });
    } else {
      commit();
      root.classList.add("vt-fallback");
      requestAnimationFrame(() => setTimeout(() => root.classList.remove("vt-fallback"), 700));
    }
  }, []);

  // Intercept same-origin link clicks and back/forward
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // On reload or back/forward into a full page load, put the reader back where they were
    const navType = performance.getEntriesByType?.("navigation")[0]?.type;
    const saved = history.state && history.state.scrollY;
    if ((navType === "reload" || navType === "back_forward") && saved > 0 && !window.location.hash) {
      requestAnimationFrame(() => window.scrollTo({ top: saved, behavior: "instant" }));
    } else {
      history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "");
    }

    // Land on #hash on first load (pre-rendered pages don't scroll themselves
    // once scroll restoration is manual)
    if (window.location.hash) requestAnimationFrame(() => scrollToHash(window.location.hash, false));

    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (!isKnown(normalizePath(url.pathname))) return;
      e.preventDefault();
      go(url.href);
    }
    function onPop(e) {
      // Fragment-only change on the same page (address bar #id, or back between anchors)
      if (normalizePath(window.location.pathname) === locRef.current.path) {
        if (window.location.hash && !(e.state && e.state.scrollY != null)) scrollToHash(window.location.hash, false);
        else window.scrollTo({ top: (e.state && e.state.scrollY) || 0, behavior: "instant" });
        return;
      }
      go(window.location.href, { pop: true, scrollY: e.state && e.state.scrollY });
    }
    let saveTimer = null;
    function onScroll() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        history.replaceState({ ...(history.state || {}), scrollY: window.scrollY }, "");
      }, 120);
    }
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onScroll);
    };
  }, [go, isKnown]);

  // After a navigation (not the first paint): meta, focus, announce
  useEffect(() => {
    if (loc.n === 0) return;
    onNavigated && onNavigated(loc.path);
    const main = document.getElementById("main");
    if (main) main.focus({ preventScroll: true });
  }, [loc, onNavigated]);

  const value = useMemo(() => ({ path: loc.path, hash: loc.hash, navigate: go }), [loc.path, loc.hash, go]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}
