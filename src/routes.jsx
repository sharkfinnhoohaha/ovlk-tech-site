import Home from "./pages/Home.jsx";
import Work from "./pages/Work.jsx";
import CaseStudy from "./pages/CaseStudy.jsx";
import Services from "./pages/Services.jsx";
import Approach from "./pages/Approach.jsx";
import Contact from "./pages/Contact.jsx";
import NotFound from "./pages/NotFound.jsx";

const T = (s) => `${s} · OVLK / TECH`;

export const ROUTES = {
  "/": {
    Page: Home,
    title: "OVLK / TECH · Practical software, shaped to fit.",
    description:
      "Overlook Tech is the software division of Overlook Strategy in Ventura, California: websites, staff dashboards, client portals and automation, built as part of a plan.",
  },
  "/work": {
    Page: Work,
    title: T("Work"),
    description:
      "Case studies: a staff dashboard and client portal in daily use at Ventura Forward, and Pier and Point, a local newsroom with an AI-assisted pipeline.",
  },
  "/work/ventura-forward": {
    Page: () => <CaseStudy id="ventura-forward" />,
    title: T("Ventura Forward case study"),
    description:
      "How Overlook Strategy and Overlook Tech gave Ventura Forward one system for its clients: a staff dashboard and client portal with automatic invoicing, reports and eleven safety guardrails.",
  },
  "/work/pier-and-point": {
    Page: () => <CaseStudy id="pier-and-point" />,
    title: T("Pier and Point case study"),
    description:
      "Pier and Point is a Ventura County newsroom with an AI-assisted pipeline that summarizes public documents into drafts, while a named editor signs off on every story.",
  },
  "/services": {
    Page: Services,
    title: T("Services"),
    description:
      "Websites and publications, staff dashboards and client portals, automation and AI-assisted workflows, and the hosting, data and payments underneath.",
  },
  "/approach": {
    Page: Approach,
    title: T("Approach"),
    description:
      "Strategy first, then software. How Overlook Tech works with Overlook Strategy, from the first conversation to hand-off.",
  },
  "/contact": {
    Page: Contact,
    title: T("Start a project"),
    description:
      "Tell Overlook Tech what's getting in the way. Four short steps, about a minute, and a personal reply.",
  },
};

export const NOT_FOUND = {
  Page: NotFound,
  title: T("Page not found"),
  description: "This page doesn't exist.",
};

export const routeFor = (path) => ROUTES[path] || NOT_FOUND;
export const isKnown = (path) => Boolean(ROUTES[path]);
