/* Intake form options, shared by the form (src/components/ProjectForm.jsx)
   and the relay (api/intake.js) that forwards submissions to the
   Overlook Works intake queue. */

export const NEEDS = [
  { id: "website",    icon: "◇", label: "Website",             sub: "Business sites, editorial, newsletters" },
  { id: "app",        icon: "◈", label: "Web app / dashboard", sub: "Staff dashboards, client portals, reports" },
  { id: "automation", icon: "◉", label: "Automation",          sub: "Invoicing, reports, AI-assisted workflows" },
  { id: "infra",      icon: "◎", label: "Infrastructure",      sub: "Hosting, domains, databases" },
  { id: "unsure",     icon: "◌", label: "Not sure yet",        sub: "Let's start with a conversation" },
];

export const TIMELINES = ["As soon as possible", "1–3 months", "3–6 months", "Just exploring"];

// `value` is what lands in the queue, `label` is what the chip shows.
export const BUDGETS = [
  { label: "Under $2k",  value: "Under $2,000" },
  { label: "$2–5k",      value: "$2,000 – $5,000" },
  { label: "$5–10k",     value: "$5,000 – $10,000" },
  { label: "$10k+",      value: "$10,000+" },
  { label: "Not sure",   value: "Not sure yet" },
];

export const LIMITS = { short: 120, phone: 40, problem: 4000 };

export const EMAIL_RE = /^(?!\.)(?!.*\.\.)[^\s@]+(?<!\.)@(?!-)(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/;

/* Overlook Works project types: branding, web_development, branding_and_web,
   audio_production, strategy_consulting, other. */
export function projectTypeFor(needs) {
  if (needs.includes("website") || needs.includes("app")) return "web_development";
  if (needs.length === 1 && needs[0] === "unsure") return "strategy_consulting";
  return "other";
}

/* Validate a raw submission. Returns { ok, errors, data } where data is
   trimmed and clipped. Used on both sides so the messages match. */
export function validateIntake(raw = {}) {
  // Single-line fields: strip control characters (incl. CR/LF). Multi-line keeps newlines.
  const str = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max) : "");
  const text = (v, max) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim().slice(0, max) : "");
  const tooLong = typeof raw.email === "string" && raw.email.trim().length > LIMITS.short;
  const needs = Array.isArray(raw.needs)
    ? [...new Set(raw.needs.filter((n) => NEEDS.some((x) => x.id === n)))]
    : [];
  const data = {
    needs,
    problem:  text(raw.problem, LIMITS.problem),
    timeline: TIMELINES.includes(raw.timeline) ? raw.timeline : "",
    budget:   BUDGETS.some((b) => b.value === raw.budget) ? raw.budget : "",
    name:     str(raw.name, LIMITS.short),
    company:  str(raw.company, LIMITS.short),
    email:    str(raw.email, LIMITS.short),
    phone:    str(raw.phone, LIMITS.phone),
    referral: str(raw.referral, LIMITS.short),
  };
  const errors = {};
  if (!data.needs.length) errors.needs = "Pick at least one.";
  if (data.problem.length < 10) errors.problem = "A sentence or two is plenty.";
  if (!data.budget) errors.budget = "Pick a range, or “Not sure”.";
  if (!data.name) errors.name = "We'll need your name.";
  if (!data.company) errors.company = "A business or organization name. Your own name is fine too.";
  if (tooLong || !EMAIL_RE.test(data.email)) errors.email = data.email ? "That email doesn't look right." : "We'll need an email to reply to.";
  return { ok: Object.keys(errors).length === 0, errors, data };
}

/* Map a validated submission to the Overlook Works IntakeCreate payload. */
export function toOverlookWorks(d) {
  const labels = d.needs.map((id) => NEEDS.find((n) => n.id === id).label);
  const description = [
    d.problem,
    "",
    `Needs: ${labels.join(", ")}`,
    d.timeline ? `Timeline: ${d.timeline}` : null,
    "Submitted from ovlk.tech",
  ].filter((l) => l !== null).join("\n");
  return {
    company_name: d.company,
    contact_name: d.name,
    email: d.email,
    phone: d.phone || null,
    project_type: projectTypeFor(d.needs),
    project_description: description,
    budget_range: d.budget || null,
    services: labels,
    referral_source: d.referral ? `ovlk.tech · ${d.referral}` : "ovlk.tech",
  };
}
