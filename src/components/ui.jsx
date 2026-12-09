import { useEffect, useLayoutEffect, useRef } from "react";

/* ============================================================
   Shared primitives: buttons, eyebrows, headers, reveal + snap
   ============================================================ */

export function ArrowNE({ size = 12 }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M8.91 9.09L9 3L2.91 3.09L2.90 4.32L6.86 4.25L2.56 8.56L3.44 9.44L7.75 5.14L7.69 9.11L8.91 9.09Z" fill="currentColor" />
    </svg>
  );
}

/* Flagship button. Renders an <a> when given href, otherwise <button>.
   All motion lives in CSS (.btn): spring lift on hover, accent wipe,
   arrow fly-through, a quick physical press. */
export function Button({ href, children, variant = "primary", size, external, className = "", ...rest }) {
  const cls = `btn btn--${variant}${size ? ` btn--${size}` : ""} ${className}`.trim();
  const inner = (
    <>
      <span className="btn__label">{children}</span>
      {variant === "primary" && (
        <span className="btn__aside" aria-hidden="true">
          <span className="btn__arrow btn__arrow--out"><ArrowNE /></span>
          <span className="btn__arrow btn__arrow--in"><ArrowNE /></span>
        </span>
      )}
      {variant === "ghost" && <span className="btn__nudge" aria-hidden="true">→</span>}
    </>
  );
  if (href) {
    const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return <a href={href} className={cls} {...ext} {...rest}>{inner}</a>;
  }
  return <button type="button" className={cls} {...rest}>{inner}</button>;
}

export function Eyebrow({ idx, children, className = "" }) {
  return (
    <span className={`eyebrow ${className}`}>
      {idx && <span className="eyebrow__idx">{idx}</span>}
      {idx && <span className="eyebrow__sep">//</span>}
      <span>{children}</span>
    </span>
  );
}

/* Page header — the first thing on every inner page. Animated by the
   page transition itself, so it isn't a .reveal. */
export function PageHeader({ idx, label, title, deck, children }) {
  return (
    <header className="page-head wrap">
      <Eyebrow idx={idx}>{label}</Eyebrow>
      <h1 className="page-head__title">{title}</h1>
      {deck && <p className="page-head__deck">{deck}</p>}
      {children}
    </header>
  );
}

export function SectionHead({ idx, label, title, deck, action }) {
  return (
    <div className="section-head reveal">
      <div>
        <Eyebrow idx={idx}>{label}</Eyebrow>
        <h2 className="section-head__title">{title}</h2>
        {deck && <p className="section-head__deck">{deck}</p>}
      </div>
      {action && <div className="section-head__action">{action}</div>}
    </div>
  );
}

const isClient = typeof window !== "undefined";
const useIsoLayoutEffect = isClient ? useLayoutEffect : useEffect;

/* Reveal-on-scroll. Re-scans whenever the route changes. Elements that
   are already on screen get their class in the same frame. */
export function useReveal(key) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal:not(.is-in)"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [key]);
}

/* Full-screen chapter snapping, done as a "settle" rather than CSS
   scroll-snap.

   CSS mandatory snapping evaluates trackpad and wheel input per event,
   so a deliberate half-screen swipe can be yanked back to where it
   started. That's the "stuck" feeling. Instead, scrolling stays fully
   native (momentum, scrollbars, keyboard, find-in-page). Only once a
   scroll comes to rest between two chapters do we glide to the next
   chapter in the direction of travel; a tiny accidental nudge settles
   back. Any new input cancels the glide instantly.

   It only switches on when every chapter fits inside the viewport, so
   content can never be trapped behind a snap point. */
export function useChapterSnap() {
  const ref = useRef(null);
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    const host = ref.current;
    if (!host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let enabled = false;
    let fitFrame = 0, raf = 0, idle = 0;
    let gliding = false, pointerDown = false;
    let anchor = window.scrollY, lastY = window.scrollY, lastDir = 0, anchorTarget = window.scrollY;

    function points() {
      const tops = Array.from(host.querySelectorAll("[data-chapter]")).map((c) => c.getBoundingClientRect().top + window.scrollY);
      tops.push(root.scrollHeight - window.innerHeight);
      return tops.map(Math.round).sort((a, b) => a - b);
    }

    function check() {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        const chapters = host.querySelectorAll("[data-chapter]");
        let fits = vh >= 600 && !reduce.matches && chapters.length > 0 && !window.matchMedia("(pointer: coarse)").matches;
        chapters.forEach((c) => { if (c.offsetHeight > vh + 2) fits = false; });
        enabled = fits;
        root.classList.toggle("snap", fits);
      });
    }

    function stopGlide() {
      if (!gliding) return;
      gliding = false;
      cancelAnimationFrame(raf);
      anchor = window.scrollY;
    }

    function glide(to) {
      const from = window.scrollY;
      const dist = to - from;
      anchorTarget = to;
      if (Math.abs(dist) < 2) { anchor = to; return; }
      const dur = Math.min(820, 380 + Math.abs(dist) * 0.45);
      const t0 = performance.now();
      gliding = true;
      const step = (now) => {
        if (!gliding) return;
        const t = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - t, 4); // ease-out-quart: quick start, soft landing
        window.scrollTo({ top: from + dist * e, behavior: "instant" });
        if (t < 1) raf = requestAnimationFrame(step);
        else { gliding = false; anchor = to; lastY = to; }
      };
      raf = requestAnimationFrame(step);
    }

    function settle() {
      if (!enabled || gliding || pointerDown) return;
      const y = window.scrollY;
      const pts = points();
      if (pts.some((p) => Math.abs(p - y) <= 2)) { anchor = y; return; }
      let prev = pts[0], next = pts[pts.length - 1];
      for (const p of pts) { if (p < y) prev = p; }
      for (let i = pts.length - 1; i >= 0; i--) { if (pts[i] > y) next = pts[i]; }
      if (y < pts[0] || y > pts[pts.length - 1]) return;
      const dir = Math.sign(y - anchor) || lastDir;
      const nudge = Math.min(56, window.innerHeight * 0.07);
      let target;
      if (dir > 0) target = y - prev > nudge ? next : prev;
      else if (dir < 0) target = next - y > nudge ? prev : next;
      else target = y - prev < next - y ? prev : next;
      glide(target);
    }

    function onScroll() {
      const y = window.scrollY;
      if (y !== lastY) lastDir = Math.sign(y - lastY);
      lastY = y;
      if (gliding) return;
      clearTimeout(idle);
      idle = setTimeout(settle, 140);
    }
    function onScrollEnd() { if (!gliding) { clearTimeout(idle); settle(); } }
    function onInput() { stopGlide(); }
    function onKey(e) {
      const t = e.target;
      const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (enabled && !typing && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        // Arrow keys step a whole chapter (a 40px nudge would just settle back)
        e.preventDefault();
        const pts = points();
        const y = gliding ? anchorTarget : window.scrollY;
        const target = e.key === "ArrowDown"
          ? pts.find((p) => p > y + 2)
          : [...pts].reverse().find((p) => p < y - 2);
        if (target != null) { stopGlide(); anchorTarget = target; glide(target); }
        return;
      }
      stopGlide();
    }
    function onPointerDown() { pointerDown = true; stopGlide(); }
    function onPointerUp() { pointerDown = false; if (!gliding) { clearTimeout(idle); idle = setTimeout(settle, 140); } }

    check();
    const ro = "ResizeObserver" in window ? new ResizeObserver(check) : null;
    if (ro) host.querySelectorAll("[data-chapter]").forEach((c) => ro.observe(c));
    window.addEventListener("resize", check);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("wheel", onInput, { passive: true });
    window.addEventListener("touchstart", onInput, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("dragend", onPointerUp);
    window.addEventListener("blur", onPointerUp);
    return () => {
      stopGlide();
      clearTimeout(idle);
      cancelAnimationFrame(fitFrame);
      ro && ro.disconnect();
      window.removeEventListener("resize", check);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("touchstart", onInput);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("dragend", onPointerUp);
      window.removeEventListener("blur", onPointerUp);
      root.classList.remove("snap");
    };
  }, []);
  return ref;
}
