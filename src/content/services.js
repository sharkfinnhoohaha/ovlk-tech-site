/* What we build. Examples only list things we have actually shipped
   (see the case studies) or set up as part of those builds. */

export const SERVICES = [
  {
    id: "websites",
    idx: "01",
    tag: "Websites",
    title: "Websites & publications",
    short: "Fast, custom-built sites you can update yourself.",
    summary:
      "Custom-built sites for businesses and publications: fast, easy to find in search, and set up so you can update them yourself.",
    examples: ["Business sites", "Editorial & news", "Newsletters", "Memberships"],
    seenIn: [{ label: "Pier and Point", path: "/work/pier-and-point" }],
    color: "#6db09a",
  },
  {
    id: "applications",
    idx: "02",
    tag: "Applications",
    title: "Staff dashboards & client portals",
    short: "One place for your team, and a window for your clients.",
    summary:
      "Staff dashboards and client portals that replace spreadsheets, sticky notes and scattered docs, built around how your team already works.",
    examples: ["Staff dashboards", "Client portals", "Monthly reports", "Billing & invoicing"],
    seenIn: [{ label: "Ventura Forward", path: "/work/ventura-forward" }],
    color: "#6b8aae",
  },
  {
    id: "automation",
    idx: "03",
    tag: "Automation",
    title: "Automation & AI-assisted workflows",
    short: "The repetitive work, done on schedule, with a person on the decisions.",
    summary:
      "Invoices, reports, reminders and AI-assisted pipelines that run on their own, with a person signing off wherever it matters.",
    examples: ["Automatic invoicing", "Scheduled reports", "Email notifications", "AI-assisted pipelines"],
    seenIn: [
      { label: "Ventura Forward", path: "/work/ventura-forward" },
      { label: "Pier and Point", path: "/work/pier-and-point" },
    ],
    color: "#b0747a",
  },
  {
    id: "infrastructure",
    idx: "04",
    tag: "Infrastructure",
    title: "Hosting, data & payments",
    short: "The plumbing, set up properly so it stays out of your way.",
    summary:
      "Hosting, domains, databases and payments, set up properly from day one so the rest of it stays out of your way.",
    examples: ["Vercel hosting", "Postgres databases", "Domains & email", "Stripe payments"],
    seenIn: [
      { label: "Ventura Forward", path: "/work/ventura-forward" },
      { label: "Pier and Point", path: "/work/pier-and-point" },
    ],
    color: "#8e7eaa",
  },
];

export const STEPS = [
  {
    n: "01", t: "Conversation", tag: "Listen", meta: "Where it starts",
    d: "A call, a coffee, an email thread, whatever works. We listen for the actual problem and what's already been tried.",
  },
  {
    n: "02", t: "Strategy", tag: "Plan", meta: "Plan + price in writing",
    d: "A written plan: what we'd build, what we wouldn't, the timeline and the cost. You decide whether to go ahead.",
  },
  {
    n: "03", t: "Build", tag: "Ship", meta: "Working previews",
    d: "Live preview links from early on, so you see the work as it happens and can steer it before anything is final.",
  },
  {
    n: "04", t: "Hand-off", tag: "Hand off", meta: "Option to own",
    d: "Your team gets walked through it. You have the option to own what was built outright, and support and maintenance are there if you want them.",
  },
];
