# OVLK / TECH

Marketing site for **Overlook Tech**, the software division of
[Overlook Strategy](https://www.overlookstrategy.com).

React 19 components, pre-rendered to static HTML at build time and hydrated in
the browser. A small client router handles navigation between real pages with
View Transitions, scroll restoration and focus management. No framework, no
runtime Babel: one esbuild pass produces a hashed JS and CSS bundle.

## Commands

```bash
npm ci            # install
npm run dev       # rebuild on change + serve on http://localhost:4173
npm run build     # write the static site to dist/
npm run preview   # serve dist/ (emulates Vercel cleanUrls + redirects)
```

## Structure

```
src/
├── entry-client.jsx   hydrates the pre-rendered page
├── entry-server.jsx   render(path) used by the build
├── template.html      HTML shell (meta, preloads, no-js → js swap)
├── App.jsx            shell: nav, <main>, footer, route meta
├── router.jsx         History API router + View Transitions
├── routes.jsx         route table (titles, descriptions)
├── content/           site, services and case-study copy
├── components/        Nav, Footer, Graph, Process, ProjectForm, ui hooks
├── pages/             Home, Work, CaseStudy, Services, Approach, Contact, 404
└── styles/            base, home, pages, form
api/intake.js          serverless relay: project form -> Overlook Works intake
public/                copied as-is (logos, favicon)
scripts/build.mjs      bundles, pre-renders every route, writes sitemap
scripts/serve.mjs      local static server
```

## Deploy

Vercel runs `npm ci` and `npm run build` and serves `dist/` (see
`vercel.json`). Hashed assets are cached immutably.

## Notes

- The project form (`/contact`) posts to `/api/intake`, which validates the
  submission and forwards it server-to-server to the Overlook Works intake
  queue (`https://overlook.works/api/intake`; override with `INTAKE_URL`).
  Field mapping lives in `src/content/intake.js`. Locally, `npm run preview`
  runs the relay in dry-run mode (it logs instead of sending); set
  `INTAKE_DRY_RUN=0` to send for real. If sending fails, the form offers the
  same details as a pre-filled email to info@overlookstrategy.com.
- Home snaps between chapters on desktop (`useChapterSnap` in
  `src/components/ui.jsx`). It is off on touch devices, short viewports and
  with reduced motion.
