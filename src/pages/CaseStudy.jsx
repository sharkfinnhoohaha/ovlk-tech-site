import CaseArt from "../components/CaseArt.jsx";
import { Button, Eyebrow } from "../components/ui.jsx";
import { CtaBand } from "../components/Blocks.jsx";
import { CASES, caseById } from "../content/cases.js";

function Chapter({ label, title, body }) {
  return (
    <section className="cs-chapter wrap reveal">
      <p className="cs-chapter__label">{label}</p>
      <div>
        <h2 className="cs-chapter__title">{title}</h2>
        {body.map((p, i) => <p key={i} className="cs-chapter__p">{p}</p>)}
      </div>
    </section>
  );
}

function Features({ c }) {
  return (
    <section className="cs-features wrap">
      <div className="cs-chapter reveal">
        <p className="cs-chapter__label">{c.id === "ventura-forward" ? "What we built" : "What's in it"}</p>
        <div className="cs-feature-grid">
          {c.features.map((f) => (
            <div key={f.group} className="cs-feature">
              <p className="cs-feature__group" style={{ color: c.color }}>{f.group}</p>
              <ul>
                {f.items.map((it) => <li key={it}>{it}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Guardrails({ g, color }) {
  return (
    <section className="cs-guard wrap">
      <div className="cs-chapter reveal">
        <p className="cs-chapter__label">Safety</p>
        <div>
          <h2 className="cs-chapter__title">{g.title}</h2>
          <p className="cs-chapter__p">{g.body}</p>
          <ul className="guard-grid">
            {g.items.map(([t, d], i) => (
              <li key={t} className="guard" style={{ "--i": i }}>
                <span className="guard__check" style={{ borderColor: color, color }}>✓</span>
                <span className="guard__t">{t}</span>
                <span className="guard__d">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Pipeline({ stages, color }) {
  return (
    <section className="cs-pipe wrap">
      <div className="cs-chapter reveal">
        <p className="cs-chapter__label">The pipeline</p>
        <ol className="pipe">
          {stages.map((s, i) => (
            <li key={s.stage} className={`pipe__stage${s.human ? " is-human" : ""}`} style={{ "--i": i, "--c": color }}>
              <p className="pipe__name"><span className="pipe__n">{String(i + 1).padStart(2, "0")}</span>{s.stage}</p>
              <ul>{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function CaseStudy({ id }) {
  const c = caseById(id);
  const idx = CASES.indexOf(c);
  const next = CASES[(idx + 1) % CASES.length];

  return (
    <article className="case">
      <header className="cs-head wrap">
        <a href="/work" className="back-link"><span aria-hidden="true">←</span> All work</a>
        <Eyebrow idx={String(idx + 1).padStart(2, "0")}>Case study · {c.year}</Eyebrow>
        <h1 className="cs-head__title">{c.title}</h1>
        <div className="cs-head__row">
          <p className="cs-head__lede">{c.lede}</p>
          <div className="cs-head__side">
            <span className="status status--pill"><span className="status__dot" />{c.status}</span>
            {c.url && <Button href={c.url} external variant="primary">Visit {c.linkLabel}</Button>}
          </div>
        </div>
      </header>

      <div className="wrap">
        <CaseArt variant={c.graphic} color={c.color} tone={c.tone} name={`art-${c.id}`} className="cs-art" />
      </div>

      <dl className="cs-facts wrap reveal">
        {c.facts.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>

      <Chapter {...c.chapters[0]} />
      {c.pipeline && <Pipeline stages={c.pipeline} color={c.color} />}
      {c.chapters.slice(1).map((ch) => <Chapter key={ch.label} {...ch} />)}
      <Features c={c} />
      {c.guardrails && <Guardrails g={c.guardrails} color={c.color} />}

      {c.note && <p className="cs-note wrap reveal">{c.note}</p>}

      <nav className="cs-next wrap reveal" aria-label="Next case study">
        <a href={next.path} className="cs-next__link">
          <span className="cs-next__label">Next case study</span>
          <span className="cs-next__title">{next.client} <span className="cs-next__arrow" aria-hidden="true">→</span></span>
          <span className="cs-next__kind">{next.kind}</span>
        </a>
      </nav>

      <CtaBand title="Want something like this?" />
    </article>
  );
}
