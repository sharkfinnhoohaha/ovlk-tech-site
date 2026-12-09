import { SITE } from "../content/site.js";
import CaseArt from "./CaseArt.jsx";
import { Button } from "./ui.jsx";

/* Case card — the whole card is one link. Its artwork shares a
   view-transition-name with the case-study header, so it morphs
   into place when you open it. */
export function CaseCard({ c, compact = false, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return (
    <a href={c.path} className={`ccard${compact ? " ccard--compact" : ""}`}>
      <CaseArt variant={c.graphic} color={c.color} tone={c.tone} name={`art-${c.id}`} className="ccard__art" />
      <div className="ccard__body">
        <p className="ccard__meta">
          <span>{c.client}</span>
          <span className="ccard__sep">·</span>
          <span className="status"><span className="status__dot" />{c.status}</span>
        </p>
        <H className="ccard__title">{c.cardTitle}</H>
        {!compact && <p className="ccard__summary">{c.summary}</p>}
        <span className="ccard__more">
          Read the case study <span className="ccard__arrow" aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
}

/* Closing call-to-action used at the foot of inner pages */
export function CtaBand({ title = "Have a problem software could fix?", deck }) {
  return (
    <section className="cta-band">
      <div className="wrap cta-band__inner reveal">
        <div>
          <h2 className="cta-band__title">{title}</h2>
          <p className="cta-band__deck">
            {deck || "Tell us what's getting in the way. We'll reply personally, and the first conversation is about the problem, not a sales pitch."}
          </p>
        </div>
        <div className="cta-band__actions">
          <Button href="/contact" size="lg">Start a project</Button>
          <a href={`mailto:${SITE.email}`} className="link cta-band__mail">{SITE.email}</a>
        </div>
      </div>
    </section>
  );
}
