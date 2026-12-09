import { PageHeader } from "../components/ui.jsx";
import { CtaBand } from "../components/Blocks.jsx";
import { SERVICES } from "../content/services.js";

export default function Services() {
  return (
    <>
      <PageHeader
        idx="02" label="Services"
        title="Four shapes the work usually takes."
        deck="Most projects are one of these, or a mix of them. Often it's a website for the public and a dashboard for the staff behind it."
      >
        <ul className="jump">
          {SERVICES.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="jump__link">
                <span className="legend-dot" style={{ background: s.color }} />{s.tag}
              </a>
            </li>
          ))}
        </ul>
      </PageHeader>

      <div className="wrap svc-list">
        {SERVICES.map((s) => (
          <section key={s.id} id={s.id} className="svc reveal" style={{ "--c": s.color }}>
            <div className="svc__idx">
              <span className="svc__num">{s.idx}</span>
              <span className="svc__tag"><span className="legend-dot" style={{ background: s.color }} />{s.tag}</span>
            </div>
            <div className="svc__main">
              <h2 className="svc__title">{s.title}</h2>
              <p className="svc__summary">{s.summary}</p>
            </div>
            <div className="svc__side">
              <p className="svc__label">Typically</p>
              <ul className="svc__examples">
                {s.examples.map((ex) => <li key={ex}>{ex}</li>)}
              </ul>
              <p className="svc__label">Seen in</p>
              <ul className="svc__seen">
                {s.seenIn.map((x) => (
                  <li key={x.path}><a href={x.path} className="link">{x.label} <span aria-hidden="true">→</span></a></li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <CtaBand title="Not sure which one you need?" deck="That's normal, and it's what the first conversation is for. Describe the problem and we'll work out the shape of the answer together." />
    </>
  );
}
