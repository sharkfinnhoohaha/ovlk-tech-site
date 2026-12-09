import Graph from "../components/Graph.jsx";
import { Button, Eyebrow, SectionHead, useChapterSnap } from "../components/ui.jsx";
import { CaseCard } from "../components/Blocks.jsx";
import { CASES } from "../content/cases.js";
import { SERVICES, STEPS } from "../content/services.js";
import { SITE } from "../content/site.js";

/* Home — five full-screen chapters that snap into place when they
   fit the viewport (see useChapterSnap). Each chapter is a doorway
   to its own page. */

function Hero() {
  return (
    <section className="hero chapter" data-chapter id="top">
      <div className="hero__graph"><Graph /></div>
      <div className="hero__veil" aria-hidden="true" />
      <div className="hero__inner wrap">
        <p className="hero__eyebrow hero-in" style={{ "--d": "0ms" }}>
          <span className="hide-sm">00</span><span className="eyebrow__sep hide-sm">//</span>
          <span>Overlook Strategy · Ventura, CA</span><span className="eyebrow__sep hide-sm">//</span>
          <span className="accent hero__avail"><span className="status__dot" />Taking on projects</span>
        </p>

        <div className="hero__copy">
          <h1 className="hero__title">
            <span className="hero-line"><span style={{ "--d": "80ms" }}>Practical software,</span></span>
            <span className="hero-line hero__title-soft"><span style={{ "--d": "170ms" }}>shaped to fit.</span></span>
          </h1>
          <p className="hero__lede hero-in" style={{ "--d": "300ms" }}>
            Overlook Tech is the software division of Overlook Strategy. We build websites,
            staff dashboards, client portals and the automation behind them, as part of a plan
            for the problem you're actually trying to solve.
          </p>
          <div className="hero__actions hero-in" style={{ "--d": "400ms" }}>
            <Button href="/contact" size="lg">Start a project</Button>
            <Button href="/work" variant="ghost" size="lg">See the work</Button>
          </div>
        </div>

        <ul className="hero__legend hero-in" style={{ "--d": "520ms" }}>
          {SERVICES.map((s) => (
            <li key={s.id}>
              <a href={`/services#${s.id}`} className="legend-link">
                <span className="legend-dot" style={{ background: s.color, boxShadow: `0 0 10px ${s.color}88` }} />
                {s.tag}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const ref = useChapterSnap();
  return (
    <div ref={ref} className="home">
      <Hero />

      <section className="chapter" data-chapter aria-labelledby="h-work">
        <div className="wrap chapter__inner">
          <SectionHead
            idx="01" label="Selected work"
            title={<span id="h-work">Real software, in real use.</span>}
            deck="A client system that a Ventura County organization runs on every day, and our own newsroom with an AI-assisted pipeline."
            action={<Button href="/work" variant="ghost">All work</Button>}
          />
          <div className="home-cases reveal">
            {CASES.map((c) => <CaseCard key={c.id} c={c} compact />)}
          </div>
        </div>
      </section>

      <section className="chapter" data-chapter aria-labelledby="h-services">
        <div className="wrap chapter__inner">
          <SectionHead
            idx="02" label="What we build"
            title={<span id="h-services">Four shapes the work usually takes.</span>}
            deck="Often a website for the public and a dashboard for the staff behind it."
            action={<Button href="/services" variant="ghost">All services</Button>}
          />
          <ul className="svc-tiles reveal">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <a href={`/services#${s.id}`} className="svc-tile" style={{ "--c": s.color }}>
                  <span className="svc-tile__idx"><span className="legend-dot" style={{ background: s.color }} />{s.idx}</span>
                  <span className="svc-tile__title">{s.title}</span>
                  <span className="svc-tile__short">{s.short}</span>
                  <span className="svc-tile__arrow" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="chapter" data-chapter aria-labelledby="h-approach">
        <div className="wrap chapter__inner">
          <SectionHead
            idx="03" label="Approach"
            title={<span id="h-approach">Strategy first. Then software.</span>}
            deck="We start with the problem in your business, plan the fix, and build software only where it's part of that plan."
            action={<Button href="/approach" variant="ghost">How we work</Button>}
          />
          <ol className="steps-row reveal">
            {STEPS.map((s) => (
              <li key={s.n} className="steps-row__item">
                <span className="steps-row__n">{s.n}</span>
                <span className="steps-row__t">{s.t}</span>
                <span className="steps-row__d">{s.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="chapter chapter--cta" data-chapter aria-labelledby="h-cta">
        <div className="chapter__graph" aria-hidden="true"><Graph interactive={false} bias={0.78} /></div>
        <div className="chapter__veil" aria-hidden="true" />
        <div className="wrap chapter__inner">
          <div className="reveal">
            <Eyebrow idx="04">Contact</Eyebrow>
            <h2 className="cta-title" id="h-cta">Tell us what's getting in the way.</h2>
            <p className="cta-lede">
              A website that isn't working, a team running on spreadsheets, clients asking for
              more visibility. We'll reply personally.
            </p>
            <div className="cta-actions">
              <Button href="/contact" size="lg">Start a project</Button>
              <a href={`mailto:${SITE.email}`} className="link cta-mail">{SITE.email}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
