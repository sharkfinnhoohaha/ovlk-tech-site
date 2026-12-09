import { useEffect, useRef, useState } from "react";
import { useRouter } from "../router.jsx";
import { NAV } from "../content/site.js";
import { Button } from "./ui.jsx";

/* ============================================================
   Nav — fixed bar, persistent across page transitions (it has
   its own view-transition-name so it never cross-fades).
   Active page gets an accent underline that slides between
   items; the bar frosts once the page scrolls.
   ============================================================ */

export function Mark() {
  return (
    <span className="mark">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <rect x="2.5" y="2.5" width="9" height="9" transform="rotate(45 7 7)" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
      <span>OVLK</span>
      <span className="mark__slash">/</span>
      <span>TECH</span>
    </span>
  );
}

const isActive = (path, item) => path === item || path.startsWith(item + "/");

export default function Nav() {
  const { path } = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu whenever the page changes
  useEffect(() => { setOpen(false); }, [path]);

  const toggleRef = useRef(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      // Return focus to the toggle when the menu closes by key or button
      if (wasOpen.current && document.activeElement && (document.activeElement === document.body || document.activeElement.closest("#mobile-menu"))) toggleRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    // Everything behind the full-screen menu is out of reach while it's open
    const behind = [document.getElementById("main"), document.querySelector(".footer"), document.querySelector(".skip")].filter(Boolean);
    behind.forEach((el) => el.setAttribute("inert", ""));
    const onKey = (e) => { if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); } };
    const onResize = () => { if (window.innerWidth > 860) setOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.documentElement.classList.add("menu-open");
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.documentElement.classList.remove("menu-open");
      behind.forEach((el) => el.removeAttribute("inert"));
    };
  }, [open]);

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <nav className="nav__bar wrap" aria-label="Main">
        <a href="/" className="nav__mark" aria-label="OVLK / TECH home">
          <Mark />
        </a>

        <ul className="nav__links">
          {NAV.map((item) => {
            const on = isActive(path, item.path);
            return (
              <li key={item.path}>
                <a href={item.path} className={`nav__link${on ? " is-active" : ""}`} aria-current={on ? "page" : undefined}>
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="nav__cta">
          <Button href="/contact" size="sm">Start a project</Button>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav__burger" aria-hidden="true"><span /><span /></span>
        </button>
      </nav>

      <div id="mobile-menu" className="mmenu" aria-hidden={!open} inert={!open}
           onClick={(e) => { if (e.target.closest("a")) setOpen(false); }}>
        <ul className="mmenu__list">
          <li style={{ "--i": 0 }}>
            <a href="/" className={path === "/" ? "is-active" : ""}>
              <span className="mmenu__idx">00</span><span>Home</span>
            </a>
          </li>
          {NAV.map((item, i) => (
            <li key={item.path} style={{ "--i": i + 1 }}>
              <a href={item.path} className={isActive(path, item.path) ? "is-active" : ""}>
                <span className="mmenu__idx">{String(i + 1).padStart(2, "0")}</span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mmenu__foot" style={{ "--i": NAV.length + 1 }}>
          <Button href="/contact" size="lg" className="btn--block">Start a project</Button>
        </div>
      </div>
    </header>
  );
}
