import { useState } from "react";
import { SITE } from "../content/site.js";
import { Button } from "./ui.jsx";

/* ============================================================
   Project intake — Kind / Shape / Details / Sent.
   With no FORM_ENDPOINT set it composes a pre-filled email, so
   it is never a dead end.
   ============================================================ */

const META_C = {
  fontFamily: "'Geist Mono', ui-monospace, monospace",
  fontSize: 11, fontWeight: 500, letterSpacing: "0.18em", textTransform: "uppercase",
};
const TEXT_C       = "#fff";
const TEXT_C_SOFT  = "rgba(255,255,255,0.78)";
const TEXT_C_MUTE  = "rgba(255,255,255,0.55)";
const TEXT_C_DEEP  = "rgba(255,255,255,0.35)";
const RULE_C       = "1px solid rgba(255,255,255,0.10)";

const KINDS = [
  { id: "website",    icon: "◇", label: "Website",            sub: "Business sites, editorial, newsletters" },
  { id: "app",        icon: "◈", label: "Web app / dashboard", sub: "Staff dashboards, client portals, reports" },
  { id: "automation", icon: "◉", label: "Automation",         sub: "Invoicing, reports, AI-assisted workflows" },
  { id: "infra",      icon: "◎", label: "Infrastructure",     sub: "Hosting, domains, databases" },
  { id: "unsure",     icon: "◌", label: "Not sure yet",       sub: "Let's start with a conversation" },
];

const TIMELINES = ["This month", "1–3 months", "3–6 months", "Just exploring"];
const BUDGETS   = ["Under $2k", "$2–5k", "$5–10k", "$10k+", "Not sure"];

/* ------------------------------------------------------------
   Form delivery config
   ------------------------------------------------------------
   Point FORM_ENDPOINT at a form backend (Formspree, a Vercel
   serverless function, Resend proxy, etc.) and submissions POST
   there as JSON. Leave it empty and the form gracefully falls
   back to composing a pre-filled email to the studio — so the
   form is never a dead end, even before a backend is wired up.
   ------------------------------------------------------------ */
const FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/abcdwxyz"
const STUDIO_EMAIL  = SITE.email;

function buildMailto({ kind, timeline, budget, name, email, details }) {
  const k = KINDS.find((x) => x.id === kind);
  const subject = `Project enquiry — ${k ? k.label : "OVLK Tech"}`;
  const body = [
    `Name: ${name || "—"}`,
    `Email: ${email || "—"}`,
    `Kind: ${k ? k.label : "—"}`,
    `Timeline: ${timeline || "—"}`,
    `Budget: ${budget || "—"}`,
    "",
    "Details:",
    details || "—",
  ].join("\n");
  return `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* ============================================================
   ProjectForm — the multi-step intake form. Lives on its own
   page (Start a project.html). Hosts the same Kind / Shape /
   Details / Sent flow that used to live in ContactSection.
   ============================================================ */
export default function ProjectForm({ accent = "#c85a3f" }) {
  const [step, setStep]       = useState(0);
  const [kind, setKind]       = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [budget, setBudget]   = useState(null);
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError]     = useState(null);
  const [viaEmail, setViaEmail] = useState(false);

  const stepNames = ["Kind", "Shape", "Details", "Sent"];

  const canAdvance = (() => {
    if (step === 0) return kind != null;
    if (step === 1) return timeline != null && budget != null;
    if (step === 2) return name.trim() && /.+@.+\..+/.test(email);
    return true;
  })();

  async function submit() {
    const payload = { kind, timeline, budget, name, email, details, source: "ovlk.tech /start" };
    setSending(true);
    setError(null);
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setViaEmail(false);
      } else {
        // No backend wired up yet — hand off to the user's email client
        window.location.href = buildMailto(payload);
        setViaEmail(true);
      }
      setSending(false);
      setStep(3);
    } catch (e) {
      setSending(false);
      setError(`Couldn't send that just now — please email ${STUDIO_EMAIL} directly.`);
    }
  }

  function next() {
    if (!canAdvance || sending) return;
    if (step === 2) { submit(); }
    else { setStep((s) => Math.min(3, s + 1)); }
  }
  function back() { setStep((s) => Math.max(0, s - 1)); }
  function reset() {
    setStep(0); setKind(null); setTimeline(null); setBudget(null);
    setName(""); setEmail(""); setDetails(""); setError(null); setViaEmail(false);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); next(); }
  }

  return (
    <div className="pform" onKeyDown={onKeyDown}>
      {/* Step header */}
      <div className="pform__head" style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "20px 28px", borderBottom: RULE_C,
      }}>
        <div style={{ ...META_C, color: TEXT_C_MUTE,
          display: "inline-flex", alignItems: "center", gap: 12,
        }}>
          <span style={{ color: accent }}>{String(Math.min(step + 1, stepNames.length)).padStart(2, "0")}</span>
          <span style={{ color: TEXT_C_DEEP }}>//</span>
          <span>{stepNames[step]}</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {stepNames.map((_, i) => (
            <span key={i} style={{
              width: 24, height: 2,
              background: i <= step ? accent : "rgba(255,255,255,0.15)",
              transition: "background 240ms ease",
            }} />
          ))}
        </div>
      </div>

      {/* Step body */}
      <div key={step} className="form-step" style={{ padding: "48px 28px 28px", minHeight: 460 }}>
        {step === 0 && (
          <StepKind kind={kind} setKind={setKind} accent={accent} />
        )}
        {step === 1 && (
          <StepShape
            timeline={timeline} setTimeline={setTimeline}
            budget={budget} setBudget={setBudget}
            accent={accent}
          />
        )}
        {step === 2 && (
          <StepDetails
            name={name} setName={setName}
            email={email} setEmail={setEmail}
            details={details} setDetails={setDetails}
            accent={accent}
          />
        )}
        {step === 3 && (
          <StepSent
            accent={accent}
            summary={{ kind, timeline, budget, name, email }}
            viaEmail={viaEmail}
            onReset={reset}
          />
        )}
      </div>

      {/* Error banner */}
      {error && step < 3 && (
        <div role="alert" style={{
          margin: "0 28px", padding: "14px 16px",
          border: "1px solid rgba(200,90,63,0.5)",
          background: "rgba(200,90,63,0.12)",
          color: "#f0c4ba",
          fontFamily: "'Geist', sans-serif", fontSize: 13.5, lineHeight: 1.5,
        }}>
          {error}{" "}
          <a href={`mailto:${STUDIO_EMAIL}`} className="link" style={{ color: "#fff" }}>
            {STUDIO_EMAIL}
          </a>
        </div>
      )}

      {/* Step footer */}
      {step < 3 && (
        <div className="pform__foot" style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "20px 28px", borderTop: RULE_C, gap: 24,
        }}>
          <button type="button" onClick={back} disabled={step === 0}
            className="btn btn--ghost btn--back"
            style={step === 0 ? { visibility: "hidden" } : undefined}>
            <span className="btn__nudge" aria-hidden="true">←</span>
            <span className="btn__label">Back</span>
          </button>
          <div className="pform__count" style={{ ...META_C, color: TEXT_C_DEEP, whiteSpace: "nowrap" }}>
            {step + 1} / {stepNames.length}
          </div>
          <Button onClick={next} disabled={!canAdvance || sending} aria-disabled={!canAdvance || sending || undefined}>
            {sending ? "Sending…" : (step === 2 ? "Send" : "Next")}
          </Button>
        </div>
      )}
    </div>
  );
}

/* ---------- Step 1: Kind ---------- */
function StepKind({ kind, setKind, accent }) {
  return (
    <div>
      <p style={{
        ...META_C, color: TEXT_C_MUTE, margin: "0 0 28px",
      }}>What kind of project?</p>
      <div className="ovlk-kind-grid" style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 0,
        border: RULE_C,
      }}>
        {KINDS.map((k, i) => {
          const isSel = kind === k.id;
          return (
            <button key={k.id} type="button" aria-pressed={isSel}
              onClick={() => setKind(k.id)}
              className={"ovlk-tcard ovlk-kind-card" + (isSel ? " is-active" : "")}
              style={{
                borderRight: i < KINDS.length - 1 ? RULE_C : "none",
              }}>
              <div className="ovlk-tcard-icon">{k.icon}</div>
              <div style={{
                fontFamily: "'Geist', sans-serif", fontWeight: 500,
                fontSize: 17, letterSpacing: "-0.015em", color: TEXT_C,
              }}>{k.label}</div>
              <div style={{
                fontFamily: "'Geist', sans-serif", fontSize: 13.5, lineHeight: 1.45,
                color: TEXT_C_MUTE,
              }}>{k.sub}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Step 2: Shape ---------- */
function StepShape({ timeline, setTimeline, budget, setBudget, accent }) {
  return (
    <div style={{ display: "grid", gap: 56 }}>
      <div>
        <p style={{ ...META_C, color: TEXT_C_MUTE, margin: "0 0 18px" }}>Timeline</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {TIMELINES.map((t) => (
            <Chip key={t} active={timeline === t} onClick={() => setTimeline(t)} accent={accent}>{t}</Chip>
          ))}
        </div>
      </div>
      <div>
        <p style={{ ...META_C, color: TEXT_C_MUTE, margin: "0 0 18px" }}>Budget (USD)</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {BUDGETS.map((b) => (
            <Chip key={b} active={budget === b} onClick={() => setBudget(b)} accent={accent}>{b}</Chip>
          ))}
        </div>
        <p style={{
          marginTop: 24, maxWidth: "44ch",
          fontFamily: "'Geist', sans-serif", fontSize: 13.5, lineHeight: 1.55,
          color: TEXT_C_MUTE,
        }}>
          Rough range only. We'll shape the actual scope and price with you, in writing,
          before any work starts.
        </p>
      </div>
    </div>
  );
}

function Chip({ active, onClick, accent, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={"ovlk-chip" + (active ? " is-active" : "")}>
      {children}
    </button>
  );
}

/* ---------- Step 3: Details ---------- */
function StepDetails({ name, setName, email, setEmail, details, setDetails, accent }) {
  return (
    <div style={{ display: "grid", gap: 28 }}>
      <Field label="Name">
        <input value={name} onChange={(e) => setName(e.target.value)}
          placeholder="Your name" autoComplete="name" autoFocus
          style={inputStyle(accent)} />
      </Field>
      <Field label="Email">
        <input value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@business.com" type="email" autoComplete="email" inputMode="email"
          style={inputStyle(accent)} />
      </Field>
      <Field label="Tell us more (optional)">
        <textarea value={details} onChange={(e) => setDetails(e.target.value)}
          placeholder="What's the actual problem? What's been tried? Anything we should know."
          rows={5}
          style={{ ...inputStyle(accent), resize: "vertical", minHeight: 120 }} />
      </Field>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ ...META_C, color: TEXT_C_MUTE, display: "block", marginBottom: 12 }}>{label}</span>
      {children}
    </label>
  );
}

function inputStyle(accent) {
  return {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid rgba(255,255,255,0.18)",
    color: "#fff",
    padding: "10px 0",
    fontFamily: "'Geist', sans-serif",
    fontSize: 17, lineHeight: 1.5,
    outline: "none",
    boxSizing: "border-box",
    letterSpacing: "-0.01em",
    transition: "border-color 200ms ease",
  };
}

/* ---------- Step 4: Sent ---------- */
function StepSent({ accent, summary, viaEmail, onReset }) {
  const k = KINDS.find((x) => x.id === summary.kind);
  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 12,
        ...META_C, color: accent,
      }}>
        <span style={{
          width: 8, height: 8, borderRadius: "50%", background: accent,
          boxShadow: `0 0 12px ${accent}88`,
        }} />
        {viaEmail ? "Almost there" : "Sent"}
      </div>
      <h3 style={{
        marginTop: 24,
        fontFamily: "'Geist', sans-serif", fontWeight: 500,
        fontSize: "clamp(1.7rem, 3vw, 2.4rem)", letterSpacing: "-0.025em",
        lineHeight: 1.15, color: "#fff",
      }}>{viaEmail
        ? `We've opened an email for you, ${summary.name || "friend"} — just hit send.`
        : `Thanks, ${summary.name || "friend"} — we'll be in touch soon.`}</h3>
      {viaEmail && (
        <p style={{
          marginTop: 14, maxWidth: "42ch",
          fontFamily: "'Geist', sans-serif", fontSize: 14.5, lineHeight: 1.6,
          color: TEXT_C_MUTE,
        }}>
          If nothing popped up, reach us directly at{" "}
          <a href={`mailto:${STUDIO_EMAIL}`} className="link" style={{ color: "#fff" }}>{STUDIO_EMAIL}</a>.
        </p>
      )}

      <div className="ovlk-cols-4" style={{
        marginTop: 40, paddingTop: 28, borderTop: RULE_C,
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24,
      }}>
        {[
          ["Kind",     k ? k.label : "—"],
          ["Timeline", summary.timeline || "—"],
          ["Budget",   summary.budget || "—"],
          ["Reply to", summary.email || "—"],
        ].map(([l, v]) => (
          <div key={l}>
            <p style={{ ...META_C, color: TEXT_C_MUTE, margin: 0 }}>{l}</p>
            <p style={{
              margin: "12px 0 0",
              fontFamily: "'Geist', sans-serif", fontSize: 15.5,
              color: TEXT_C, letterSpacing: "-0.005em",
            }}>{v}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 40, display: "flex", gap: 16 }}>
        <button type="button" onClick={onReset} className="btn btn--ghost">
          <span className="btn__label">Start another</span>
          <span className="btn__nudge" aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

