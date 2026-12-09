import { Button, PageHeader, SectionHead } from "../components/ui.jsx";
import { CtaBand } from "../components/Blocks.jsx";
import Process from "../components/Process.jsx";
import { SITE } from "../content/site.js";

const PRINCIPLES = [
  ["01", "Strategy first", "We work out what the business actually needs before deciding whether software is the answer."],
  ["02", "Safe for your team", "Demo modes, undo for deletes, audit logs: guardrails so staff can use it with confidence."],
  ["03", "Yours to own", "You can own what we build outright, and we usually recommend it. Support after launch is there if you want it."],
];

export default function Approach() {
  return (
    <>
      <PageHeader
        idx="03" label="Approach"
        title="Strategy first. Then software."
        deck="Overlook Tech is the software and web division of Overlook Strategy, a strategic planning practice in Ventura, California. We start with the problem in your business, plan the fix, and build software only where it's part of that plan."
      />

      <section className="wrap two-col reveal">
        <p>
          When Ventura Forward needed a better way to keep track of its clients, and those
          clients wanted more visibility into what they were paying for, the answer started as a
          strategy. Building a dashboard and client portal was one part of it.
        </p>
        <p>
          The build itself uses proven tools: Next.js, Postgres, Stripe and Vercel. It's made so
          people who aren't technical can use it every day without worrying about breaking
          something.
        </p>
      </section>

      <section className="wrap principles reveal" aria-labelledby="principles-h">
        <h2 id="principles-h" className="sr-only">Principles</h2>
        {PRINCIPLES.map(([n, h, p]) => (
          <div key={n} className="principle">
            <span className="principle__n">{n}</span>
            <h3 className="principle__h">{h}</h3>
            <p className="principle__p">{p}</p>
          </div>
        ))}
      </section>

      <section className="wrap section" id="process">
        <SectionHead
          idx="04" label="Process"
          title="How we work, in four steps."
          deck="Plain-English plans, a clear price up front, and working software you can try along the way."
        />
        <Process />
      </section>

      <section className="wrap section parent reveal">
        <div>
          <p className="parent__label">Part of Overlook Strategy</p>
          <h2 className="parent__title">The plan comes from the same place as the build.</h2>
        </div>
        <div>
          <p className="parent__p">
            Overlook Strategy does strategic planning. When a plan calls for software, Overlook
            Tech builds it, so nothing gets lost between the people who planned it and the
            people who make it.
          </p>
          <Button href={SITE.parentUrl} external variant="ghost">Visit overlookstrategy.com</Button>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
