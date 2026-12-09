import { useEffect, useRef, useState } from "react";
import { STEPS } from "../content/services.js";

/* ============================================================
   Process — four steps with an animated scene per step.
   Auto-advances only while on screen and not being interacted
   with; arrow keys move between steps when it has focus.
   ============================================================ */

export default function Process({ accent = "#c85a3f" }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 6000);
    return () => clearInterval(id);
  }, [paused, visible, active]);

  function onKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault(); setActive((a) => (a + 1) % STEPS.length);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault(); setActive((a) => (a - 1 + STEPS.length) % STEPS.length);
    }
  }

  const step = STEPS[active];
  return (
    <div ref={ref} className="process reveal"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="process__list" role="tablist" aria-label="Process steps" aria-orientation="vertical" onKeyDown={onKey}>
        <span className="process__rail" style={{ transform: `translateY(${active * 64}px)` }} aria-hidden="true" />
        {STEPS.map((s, i) => (
          <button key={s.n} type="button" role="tab" id={`step-${s.n}`}
            aria-selected={active === i} aria-controls="process-panel" tabIndex={active === i ? 0 : -1}
            className={`process__step${active === i ? " is-active" : ""}${i < active ? " is-past" : ""}`}
            onClick={() => setActive(i)}>
            <span className="process__n">{s.n}</span>
            <span className="process__t">{s.t}</span>
          </button>
        ))}
        <p className="process__hint">Click a step or use the arrow keys</p>
      </div>

      <div className="process__stage" id="process-panel" role="tabpanel" aria-labelledby={`step-${step.n}`}>
        <div className="process__ticker">
          <span className="process__badge"><span className="dot" />Step {step.n}</span>
          <span className="process__count">{String(active + 1).padStart(2, "0")} / {String(STEPS.length).padStart(2, "0")}</span>
        </div>
        <div className="process__visual">
          <ProcessVisual step={active} accent={accent} />
        </div>
        <div className="process__copy">
          <h3 key={`t${active}`} className="process-fade-in">{step.t}</h3>
          <p key={`d${active}`} className="process-fade-in" style={{ animationDelay: "60ms" }}>{step.d}</p>
          <div className="process__foot">
            <span className="process__meta">{step.meta}</span>
            <button type="button" className="btn btn--ghost" onClick={() => setActive((a) => (a + 1) % STEPS.length)}>
              <span className="btn__label">{active < STEPS.length - 1 ? "Next step" : "Start over"}</span>
              <span className="btn__nudge" aria-hidden="true">{active < STEPS.length - 1 ? "→" : "↺"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Animated SVG per step — one persistent scene that re-renders on step change */
export function ProcessVisual({ step, accent }) {
  return (
    <div key={step} className="process-visual-frame" style={{
      position: "absolute", inset: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {step === 0 && <VisualConversation accent={accent} />}
      {step === 1 && <VisualShape accent={accent} />}
      {step === 2 && <VisualBuild accent={accent} />}
      {step === 3 && <VisualHandoff accent={accent} />}
    </div>
  );
}

function VisualConversation({ accent }) {
  // Two nodes + a flow of message lines crossing between them
  const stroke = "rgba(255,255,255,0.45)";
  return (
    <svg viewBox="0 0 480 220" style={{ width: "100%", height: "100%", maxHeight: 240 }}>
      <defs>
        <linearGradient id="msgGrad" x1="0" x2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} stopOpacity="0.9" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* left node */}
      <g className="pv-pop" style={{ animationDelay: "0ms" }}>
        <circle cx="80" cy="110" r="22" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="80" cy="110" r="6" fill={accent} />
        <text x="80" y="160" fill="rgba(255,255,255,0.55)" fontSize="10"
          fontFamily="'Geist Mono',monospace" letterSpacing="0.22em" textAnchor="middle">YOU</text>
      </g>
      {/* right node */}
      <g className="pv-pop" style={{ animationDelay: "120ms" }}>
        <circle cx="400" cy="110" r="22" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="400" cy="110" r="6" fill="#fff" />
        <text x="400" y="160" fill="rgba(255,255,255,0.55)" fontSize="10"
          fontFamily="'Geist Mono',monospace" letterSpacing="0.22em" textAnchor="middle">OVLK</text>
      </g>
      {/* moving message lines */}
      {[0, 1, 2].map((i) => (
        <line key={i} x1="102" y1={88 + i * 22} x2="378" y2={88 + i * 22}
          stroke="url(#msgGrad)" strokeWidth="1.2"
          strokeDasharray="6 6"
          className="pv-msg" style={{ animationDelay: `${180 + i * 140}ms` }} />
      ))}
      {/* dots floating between */}
      {[0, 1, 2].map((i) => (
        <circle key={`d${i}`} cx="240" cy={88 + i * 22} r="2" fill={accent}
          className="pv-pulse" style={{ animationDelay: `${280 + i * 180}ms` }} />
      ))}
    </svg>
  );
}

function VisualShape({ accent }) {
  // A document outline being drawn line by line — sketch of a proposal
  const s = "rgba(255,255,255,0.45)";
  return (
    <svg viewBox="0 0 480 220" style={{ width: "100%", height: "100%", maxHeight: 240 }}>
      {/* Page frame */}
      <rect x="80" y="20" width="320" height="180" fill="none" stroke={s} strokeWidth="1"
        className="pv-draw-rect" />
      {/* Title rule */}
      <line x1="100" y1="48" x2="220" y2="48" stroke="#fff" strokeWidth="2"
        className="pv-draw-line" style={{ animationDelay: "120ms" }} />
      {/* body lines */}
      {[78, 96, 114, 132, 150].map((y, i) => (
        <line key={y} x1="100" y1={y} x2={100 + 200 - (i % 2) * 60} y2={y}
          stroke={s} strokeWidth="1"
          className="pv-draw-line" style={{ animationDelay: `${220 + i * 90}ms` }} />
      ))}
      {/* highlighted accent line — the "shape" being agreed */}
      <rect x="100" y="164" width="120" height="22" fill={`${accent}33`}
        stroke={accent} strokeWidth="1"
        className="pv-pop" style={{ animationDelay: "700ms" }} />
      {/* checkmark */}
      <g className="pv-pop" style={{ animationDelay: "880ms" }}>
        <circle cx="240" cy="175" r="11" fill={accent} />
        <polyline points="234,175 239,180 248,170" fill="none"
          stroke="var(--ovlk-bg, #0a2230)" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function VisualBuild({ accent }) {
  // Module bars stacking + connecting lines being drawn
  return (
    <svg viewBox="0 0 480 220" style={{ width: "100%", height: "100%", maxHeight: 240 }}>
      {/* Build progress rail */}
      <line x1="40" y1="200" x2="440" y2="200" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
      <line x1="40" y1="200" x2="440" y2="200" stroke={accent} strokeWidth="2"
        className="pv-progress" />
      {/* Modules — bars rising up */}
      {[
        { x: 70,  w: 50, h: 80,  d: 0,    label: "auth" },
        { x: 130, w: 50, h: 130, d: 140,  label: "data" },
        { x: 190, w: 50, h: 100, d: 280,  label: "ui" },
        { x: 250, w: 50, h: 150, d: 420,  label: "api" },
        { x: 310, w: 50, h: 90,  d: 560,  label: "ci" },
        { x: 370, w: 50, h: 120, d: 700,  label: "deploy" },
      ].map((m) => (
        <g key={m.label}>
          <rect x={m.x} y={200 - m.h} width={m.w} height={m.h}
            fill={`${accent}1c`} stroke={accent} strokeWidth="1"
            className="pv-rise"
            style={{ animationDelay: `${m.d}ms`, transformOrigin: `${m.x + m.w/2}px 200px` }} />
          <text x={m.x + m.w/2} y={216} fill="rgba(255,255,255,0.55)"
            fontSize="9" fontFamily="'Geist Mono',monospace"
            letterSpacing="0.18em" textAnchor="middle"
            className="pv-fade-in" style={{ animationDelay: `${m.d + 200}ms` }}>{m.label}</text>
        </g>
      ))}
    </svg>
  );
}

function VisualHandoff({ accent }) {
  // Repository / key being handed from left to right
  const s = "rgba(255,255,255,0.4)";
  return (
    <svg viewBox="0 0 480 220" style={{ width: "100%", height: "100%", maxHeight: 240 }}>
      {/* OVLK box */}
      <rect x="40"  y="80" width="120" height="60" fill="none" stroke={s} strokeWidth="1" />
      <text x="100" y="115" fill="rgba(255,255,255,0.55)" fontSize="10"
        fontFamily="'Geist Mono',monospace" letterSpacing="0.22em" textAnchor="middle">OVLK</text>
      {/* You box */}
      <rect x="320" y="80" width="120" height="60" fill="none" stroke={accent} strokeWidth="1.2" />
      <text x="380" y="115" fill="#fff" fontSize="10"
        fontFamily="'Geist Mono',monospace" letterSpacing="0.22em" textAnchor="middle">YOU</text>
      {/* Connecting arrow */}
      <line x1="160" y1="110" x2="320" y2="110" stroke={accent} strokeWidth="1.2"
        strokeDasharray="4 4" className="pv-dash" />
      {/* Token moving along the line */}
      <g className="pv-travel">
        <rect x="-12" y="-8" width="24" height="16" fill={accent} />
        <text x="0" y="3" fill="var(--ovlk-bg,#0a2230)" fontSize="9"
          fontFamily="'Geist Mono',monospace" letterSpacing="0.2em" textAnchor="middle">KEY</text>
      </g>
      {/* artifact list under YOU */}
      {["code", "infra", "docs", "keys"].map((l, i) => (
        <text key={l} x="380" y={165 + i * 14}
          fill="rgba(255,255,255,0.6)" fontSize="10"
          fontFamily="'Geist Mono',monospace" letterSpacing="0.18em" textAnchor="middle"
          className="pv-fade-in" style={{ animationDelay: `${500 + i * 100}ms` }}>
          ✓ {l}
        </text>
      ))}
    </svg>
  );
}
