import { useEffect, useRef, useState } from "react";
import { SITE } from "../content/site.js";
import { BUDGETS, LIMITS, NEEDS, TIMELINES, validateIntake } from "../content/intake.js";
import { Button } from "./ui.jsx";

/* ============================================================
   Project intake: Needs / Problem / Budget / You / Sent.
   Posts to /api/intake (api/intake.js), which forwards to the
   Overlook Works intake queue. If that fails, the person can
   retry or send the same details by email.
   ============================================================ */

const ENDPOINT = "/api/intake";
const DRAFT_KEY = "ovlk:intake-draft";
const STEPS = ["Needs", "Problem", "Budget", "You", "Sent"];

// Which step owns each field, for validation and error routing.
const STEP_FIELDS = [["needs"], ["problem"], ["budget"], ["name", "company", "email"]];

const EMPTY = {
  needs: [], problem: "", timeline: "", budget: "",
  name: "", company: "", email: "", phone: "", referral: "", website: "",
};

function buildMailto(f) {
  const needs = f.needs.map((id) => NEEDS.find((n) => n.id === id)?.label).filter(Boolean);
  const body = [
    `Name: ${f.name || "—"}`,
    `Company: ${f.company || "—"}`,
    `Email: ${f.email || "—"}`,
    f.phone && `Phone: ${f.phone}`,
    `Needs: ${needs.join(", ") || "—"}`,
    `Timeline: ${f.timeline || "—"}`,
    `Budget: ${f.budget || "—"}`,
    "",
    f.problem || "",
  ].filter((l) => l !== false && l !== "").join("\n");
  const subject = `Project enquiry from ovlk.tech${f.company ? ` · ${f.company}` : ""}`;
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ProjectForm() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [shown, setShown] = useState({});        // steps whose errors are visible
  const [serverErrors, setServerErrors] = useState({});
  const [status, setStatus] = useState("idle");   // idle | sending | failed | rejected
  const [announce, setAnnounce] = useState("");
  const moved = useRef(false);                     // step changed by the person, not by restore
  const [shake, setShake] = useState(0);
  const bodyRef = useRef(null);
  const restored = useRef(false);

  // Restore an unfinished draft (after hydration, so markup matches)
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (saved && typeof saved === "object") {
        setForm({ ...EMPTY, ...saved.form, website: "" });
        if (Number.isInteger(saved.step) && saved.step >= 0 && saved.step < 4) setStep(saved.step);
      }
    } catch {}
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try {
      if (step >= 4) sessionStorage.removeItem(DRAFT_KEY);
      else sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step, form: { ...form, website: "" } }));
    } catch {}
  }, [form, step]);

  // After a step change, move focus into the new step (first field, or its question)
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const body = bodyRef.current;
    // Touch devices: don't pop the keyboard, just bring the step into focus
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const field = coarse ? null : body?.querySelector("input:not([tabindex='-1']), textarea");
    const target = field || body?.querySelector("[data-step-focus]") || body;
    target?.focus({ preventScroll: true });
  }, [step]);

  const { errors: liveErrors } = validateIntake(form);
  const errors = { ...liveErrors, ...serverErrors };
  const stepHasErrors = (i) => STEP_FIELDS[i]?.some((f) => liveErrors[f]);
  const errFor = (field) => {
    const i = STEP_FIELDS.findIndex((fs) => fs.includes(field));
    return shown[i] ? errors[field] : undefined;
  };

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (serverErrors[field]) setServerErrors(({ [field]: _, ...rest }) => rest);
    if (status === "rejected") setStatus("idle");
  }

  function toggleNeed(id) {
    setForm((f) => {
      const has = f.needs.includes(id);
      let needs = has ? f.needs.filter((n) => n !== id) : [...f.needs, id];
      // "Not sure yet" stands alone
      if (!has) needs = id === "unsure" ? ["unsure"] : needs.filter((n) => n !== "unsure");
      return { ...f, needs };
    });
  }

  function focusFirstError(i) {
    requestAnimationFrame(() => {
      const field = STEP_FIELDS[i].find((f) => errors[f] || liveErrors[f]);
      const el = bodyRef.current?.querySelector(`[data-field="${field}"]`);
      el?.focus({ preventScroll: false });
    });
  }

  function goTo(i) {
    moved.current = true;
    setAnnounce(i === 4 ? "Sent. Thanks, we'll be in touch within one to two business days." : `Step ${i + 1} of 4: ${STEPS[i]}`);
    setStep(i);
    // Keep the top of the form in view on small screens
    const top = bodyRef.current?.closest(".pform")?.getBoundingClientRect().top;
    if (top != null && top < 0) window.scrollBy({ top: top - 96, behavior: "smooth" });
  }

  function next() {
    if (status === "sending") return;
    if (stepHasErrors(step)) {
      setShown((s) => ({ ...s, [step]: true }));
      setShake((n) => n + 1);
      focusFirstError(step);
      return;
    }
    if (step === 3) submit();
    else goTo(step + 1);
  }
  function back() { if (step > 0 && status !== "sending") goTo(step - 1); }

  async function submit() {
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(form),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 422) {
        const errs = body.errors || {};
        const first = STEP_FIELDS.findIndex((fs) => fs.some((f) => errs[f]));
        if (first < 0) { setStatus("rejected"); return; }   // refused upstream, no field to point at
        setServerErrors(errs);
        setShown((s) => ({ ...s, [first]: true }));
        setStatus("idle");
        goTo(first);
        return;
      }
      if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
      setStatus("idle");
      goTo(4);
    } catch {
      setStatus("failed");
    }
  }

  function reset() {
    setForm(EMPTY); setShown({}); setServerErrors({}); setStatus("idle"); goTo(0);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && step < 4) { e.preventDefault(); next(); }
  }

  const sending = status === "sending";

  return (
    <form className="pform" onKeyDown={onKeyDown} onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
      <div className="pform__head">
        <p className="pform__step">
          <span className="pform__num">{String(Math.min(step + 1, 4)).padStart(2, "0")}</span>
          <span className="pform__sep">//</span>
          <span>{STEPS[step]}</span>
        </p>
        <ol className="pform__bars" aria-label={`Step ${Math.min(step + 1, 4)} of 4`}>
          {STEPS.slice(0, 4).map((s, i) => (
            <li key={s} className={i <= step ? "is-on" : undefined} />
          ))}
        </ol>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">{announce}</p>
      <div ref={bodyRef} key={step} className="form-step pform__body" tabIndex={-1}>
        {step === 0 && (
          <fieldset className="pf-set">
            <legend className="pf-q" tabIndex={-1} data-step-focus>What do you need? <span className="pf-q__hint">Pick any that apply</span></legend>
            <div className="pf-kinds" data-field="needs" tabIndex={-1}>
              {NEEDS.map((k) => {
                const on = form.needs.includes(k.id);
                return (
                  <button key={k.id} type="button" aria-pressed={on} onClick={() => toggleNeed(k.id)}
                    className={"ovlk-tcard pf-kind" + (on ? " is-active" : "")}>
                    <span className="ovlk-tcard-icon" aria-hidden="true">{k.icon}</span>
                    <span className="pf-kind__label">{k.label}</span>
                    <span className="pf-kind__sub">{k.sub}</span>
                    <span className="pf-kind__check" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <FieldError msg={errFor("needs")} shake={shake} />
          </fieldset>
        )}

        {step === 1 && (
          <div className="pf-stack">
            <Field label="What are you trying to solve?" error={errFor("problem")} shake={shake}
              hint="The problem matters more than the solution you have in mind.">
              <textarea data-field="problem" value={form.problem} rows={5}
                maxLength={LIMITS.problem}
                onChange={(e) => set("problem", e.target.value)}
                placeholder="e.g. We track clients in three spreadsheets and invoices go out late."
                aria-invalid={!!errFor("problem")} />
            </Field>
            <fieldset className="pf-set">
              <legend className="pf-q">When would you like to start? <span className="pf-q__hint">Optional</span></legend>
              <div className="pf-chips">
                {TIMELINES.map((t) => (
                  <Chip key={t} active={form.timeline === t}
                    onClick={() => set("timeline", form.timeline === t ? "" : t)}>{t}</Chip>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <fieldset className="pf-set">
            <legend className="pf-q" tabIndex={-1} data-step-focus>Rough budget (USD)</legend>
            <div className="pf-chips" data-field="budget" tabIndex={-1}>
              {BUDGETS.map((b) => (
                <Chip key={b.value} active={form.budget === b.value}
                  onClick={() => set("budget", b.value)}>{b.label}</Chip>
              ))}
            </div>
            <FieldError msg={errFor("budget")} shake={shake} />
            <p className="pf-note">
              A range is enough. We agree the actual scope and price with you, in writing,
              before any work starts.
            </p>
          </fieldset>
        )}

        {step === 3 && (
          <div className="pf-grid">
            <Field label="Name" error={errFor("name")} shake={shake}>
              <input data-field="name" value={form.name} autoComplete="name"
                maxLength={LIMITS.short} placeholder="Your name"
                onChange={(e) => set("name", e.target.value)} aria-invalid={!!errFor("name")} />
            </Field>
            <Field label="Company or organization" error={errFor("company")} shake={shake}>
              <input data-field="company" value={form.company} autoComplete="organization"
                maxLength={LIMITS.short} placeholder="Business name"
                onChange={(e) => set("company", e.target.value)} aria-invalid={!!errFor("company")} />
            </Field>
            <Field label="Email" error={errFor("email")} shake={shake}>
              <input data-field="email" value={form.email} type="email" inputMode="email" autoComplete="email"
                maxLength={LIMITS.short} placeholder="you@business.com"
                onChange={(e) => set("email", e.target.value)} aria-invalid={!!errFor("email")} />
            </Field>
            <Field label="Phone" optional>
              <input data-field="phone" value={form.phone} type="tel" inputMode="tel" autoComplete="tel"
                maxLength={LIMITS.phone} placeholder="If you'd rather talk"
                onChange={(e) => set("phone", e.target.value)} />
            </Field>
            <Field label="How did you hear about us?" optional wide>
              <input data-field="referral" value={form.referral}
                maxLength={LIMITS.short} placeholder="A referral, a search, Overlook Strategy…"
                onChange={(e) => set("referral", e.target.value)} />
            </Field>
            {/* Honeypot: hidden from people and assistive tech */}
            <div className="pf-hp" aria-hidden="true">
              <label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={form.website}
                onChange={(e) => set("website", e.target.value)} /></label>
            </div>
          </div>
        )}

        {step === 4 && <Sent form={form} onReset={reset} />}
      </div>

      {status === "rejected" && step === 3 && (
        <div className="pf-alert" role="alert">
          <p>Some of those details weren't accepted. Please check them, or send the same details by email.</p>
          <div className="pf-alert__actions">
            <a className="link" href={buildMailto(form)}>Send by email instead</a>
          </div>
        </div>
      )}

      {status === "failed" && step === 3 && (
        <div className="pf-alert" role="alert">
          <p>That didn't go through. Nothing was lost: try again, or send the same details by email.</p>
          <div className="pf-alert__actions">
            <button type="button" className="link" onClick={submit}>Try again</button>
            <a className="link" href={buildMailto(form)}>Send by email instead</a>
          </div>
        </div>
      )}

      {step < 4 && (
        <div className="pform__foot">
          <button type="button" onClick={back} disabled={step === 0 || sending}
            className="btn btn--ghost btn--back" style={step === 0 ? { visibility: "hidden" } : undefined}>
            <span className="btn__nudge" aria-hidden="true">←</span>
            <span className="btn__label">Back</span>
          </button>
          <span className="pform__count">{step + 1} / 4</span>
          <Button type="submit" aria-busy={sending || undefined} className={sending ? "is-busy" : undefined}>
            {sending ? "Sending" : step === 3 ? "Send" : "Next"}
          </Button>
        </div>
      )}
    </form>
  );
}

function Field({ label, hint, optional, wide, error, shake, children }) {
  return (
    <label className={"pf-field" + (wide ? " pf-field--wide" : "") + (error ? " has-error" : "")}>
      <span className="pf-label">
        {label}{optional && <span className="pf-q__hint">Optional</span>}
      </span>
      {hint && <span className="pf-hint">{hint}</span>}
      {children}
      <FieldError msg={error} shake={shake} />
    </label>
  );
}

function FieldError({ msg, shake }) {
  if (!msg) return null;
  return <span key={shake} className="pf-error" role="alert">{msg}</span>;
}

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={"ovlk-chip" + (active ? " is-active" : "")}>
      {children}
    </button>
  );
}

function Sent({ form, onReset }) {
  const needs = form.needs.map((id) => NEEDS.find((n) => n.id === id)?.label).join(", ");
  const budget = BUDGETS.find((b) => b.value === form.budget)?.label;
  const first = form.name.split(/\s+/)[0];
  return (
    <div className="pf-sent">
      <p className="pf-sent__badge"><span className="pf-sent__dot" />Received</p>
      <h3 className="pf-sent__title" tabIndex={-1} data-step-focus>Thanks{first ? `, ${first}` : ""}. We'll be in touch within one to two business days.</h3>
      <p className="pf-sent__p">
        A person reads every one of these. If it's urgent, email{" "}
        <a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a>.
      </p>
      <dl className="pf-sent__sum">
        {[
          ["Needs", needs || "—"],
          ["Timeline", form.timeline || "—"],
          ["Budget", budget || "—"],
          ["Reply to", form.email || "—"],
        ].map(([l, v]) => (
          <div key={l}><dt>{l}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <button type="button" onClick={onReset} className="btn btn--ghost pf-sent__again">
        <span className="btn__label">Start another</span>
        <span className="btn__nudge" aria-hidden="true">→</span>
      </button>
    </div>
  );
}
