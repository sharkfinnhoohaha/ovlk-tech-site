/* Case studies.
   Ventura Forward is a private client system, shown with permission.
   Never add: pricing, fees, payment terms, client names or data,
   revenue figures, or the client contact's surname. */

export const CASES = [
  {
    id: "ventura-forward",
    path: "/work/ventura-forward",
    client: "Ventura Forward",
    year: 2026,
    status: "In daily use",
    kind: "Staff dashboard + client portal",
    title: "A client dashboard and portal for a community organization",
    cardTitle: "A dashboard for the team, a portal for its clients",
    summary:
      "Ventura Forward needed a reliable way to keep track of its clients, and those clients were asking for more transparency. Overlook Strategy worked out the plan; Overlook Tech built the software at the centre of it.",
    tags: ["Strategy", "Staff dashboard", "Client portal", "Stripe", "Automation"],
    graphic: "dashboard",
    color: "#6b8aae",
    tone: "rgba(107,138,174,0.10)",
    private: true,
    lede:
      "Ventura Forward is a community news, civic and events organization in Ventura County that works with local partners. As it grew, keeping track of those partners got harder, and the partners wanted a clearer view of what they were getting.",
    facts: [
      ["Client", "Ventura Forward"],
      ["Status", "In daily use with real clients"],
      ["Scope", "Strategy, staff dashboard, client portal, automation"],
      ["Stack", "Next.js, Postgres, Stripe, Vercel"],
    ],
    chapters: [
      {
        label: "The problem",
        title: "Two needs, one root cause.",
        body: [
          "The team needed a dependable way to keep track of every client: who they were, what they'd signed up for, and when someone last spoke to them.",
          "At the same time, clients were asking for more transparency. They wanted to see what they were paying for, without having to ask.",
        ],
      },
      {
        label: "The strategy",
        title: "Plan first, then build.",
        body: [
          "Overlook Strategy started with the problem rather than the software. The plan that came out of that work put clients, communication, billing and reporting in one place for the team, and gave clients a view of their own.",
          "Software was one part of that plan. Overlook Tech built it.",
        ],
      },
    ],
    features: [
      {
        group: "Clients",
        items: [
          "Every client, package and conversation in one place",
          "An early-warning view of clients who may be drifting away",
        ],
      },
      {
        group: "Communication",
        items: [
          "An inbox that flags any client with no contact in 14+ days",
          "Clients emailed automatically when they're featured",
        ],
      },
      {
        group: "Billing",
        items: [
          "Stripe invoices sent on schedule, with hosted invoice pages",
          "Failed payments flagged for follow-up",
        ],
      },
      {
        group: "Reporting",
        items: ["Monthly performance reports, generated as PDFs and sent"],
      },
      {
        group: "Onboarding",
        items: ["Sign-up to Stripe customer to welcome email to portal access, with nobody re-typing anything"],
      },
    ],
    guardrails: {
      title: "Eleven guardrails, so anyone on the team can use it.",
      body:
        "Software that staff are nervous to touch doesn't get used. So the system is built to be hard to break.",
      items: [
        ["Demo mode", "Try anything without touching real data."],
        ["30-day undo", "Deleted records can be restored for a month."],
        ["Audit log", "Every change is recorded: who, what and when."],
        ["Kill switch", "Automations can be paused instantly."],
        ["Confirm by typing", "Destructive actions need a deliberate confirmation."],
        ["Friendly errors", "Plain-English messages instead of error codes."],
      ],
    },
    note: "Private client system, shown with permission. Client data, pricing and screenshots stay private.",
  },
  {
    id: "pier-and-point",
    path: "/work/pier-and-point",
    client: "Pier and Point",
    year: 2026,
    status: "Live",
    kind: "Newsroom + automated pipeline",
    title: "An independent newsroom with an automated pipeline",
    cardTitle: "A local newsroom with an AI-assisted pipeline",
    summary:
      "Our own local news publication for Ventura County, from Ojai to Thousand Oaks. Behind it is a pipeline that does the slow reading, while a person makes every editorial call.",
    tags: ["Website", "AI pipeline", "Newsletter", "Memberships"],
    url: "https://pierandpoint.com",
    linkLabel: "pierandpoint.com",
    graphic: "editorial",
    color: "#6db09a",
    tone: "rgba(109,176,154,0.10)",
    lede:
      "Pier and Point is hyperlocal journalism for Ventura County, published under Overlook Strategy. Local news means reading a lot of public documents. The pipeline handles the reading; people handle the judgement.",
    facts: [
      ["Publication", "Pier and Point"],
      ["Status", "Live"],
      ["Scope", "Website, newsletter, memberships, AI-assisted pipeline"],
      ["Stack", "Next.js, Vercel"],
    ],
    pipeline: [
      {
        stage: "Sources",
        items: ["Council agendas", "Planning packets", "Public-records responses", "Public meetings"],
      },
      {
        stage: "Pipeline",
        items: ["Summarized into drafts", "Meetings transcribed", "Claims cross-checked against sources", "Headlines suggested"],
      },
      {
        stage: "Editor",
        items: ["A named person reviews every story", "Nothing publishes without sign-off"],
        human: true,
      },
      {
        stage: "Readers",
        items: ["Each story carries an AI disclosure", "Morning Brief newsletter by 7 a.m."],
      },
    ],
    chapters: [
      {
        label: "The idea",
        title: "Automate the reading. Keep people on the decisions.",
        body: [
          "A council agenda can run to hundreds of pages. The pipeline summarizes agendas, planning packets and public-records responses into drafts, transcribes public meetings, and checks claims against the source documents.",
          "Publishing is gated: a named reviewer has to sign off before anything goes out, and every story says how AI was used.",
        ],
      },
      {
        label: "Why it matters to you",
        title: "The same pattern fits most businesses.",
        body: [
          "Most teams have a pile of reading, sorting or data entry that eats the week. The same approach works there: let software do the slow part, and keep a person on anything that matters.",
        ],
      },
    ],
    features: [
      { group: "Reader products", items: ["Daily Morning Brief newsletter", "Harbor Watch investigative series", "Pier+ reader memberships", "Sponsored beats for local businesses"] },
      { group: "Coverage", items: ["Civic, coastal and public-safety beats", "From Ojai to Thousand Oaks"] },
    ],
  },
];

export const caseById = (id) => CASES.find((c) => c.id === id);
