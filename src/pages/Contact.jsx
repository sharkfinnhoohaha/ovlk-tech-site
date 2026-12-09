import Graph from "../components/Graph.jsx";
import ProjectForm from "../components/ProjectForm.jsx";
import { PageHeader } from "../components/ui.jsx";
import { SITE } from "../content/site.js";

export default function Contact() {
  return (
    <div className="contact">
      <div className="contact__graph" aria-hidden="true"><Graph interactive={false} bias={0.8} /></div>
      <div className="contact__veil" aria-hidden="true" />

      <PageHeader
        idx="04" label="Contact"
        title="Tell us what you're building."
        deck="Four short steps: what kind of project, the shape of it, and how to reach you. It takes about a minute, and you'll hear back from a person, not an autoresponder."
      />

      <section className="wrap contact__form">
        <ProjectForm />
      </section>

      <dl className="wrap contact__meta reveal">
        <div><dt>Email</dt><dd><a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a></dd></div>
        <div><dt>Based in</dt><dd>{SITE.location}</dd></div>
        <div><dt>Part of</dt><dd><a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" className="link">Overlook Strategy ↗</a></dd></div>
        <div><dt>Prefer to talk?</dt><dd>Email us and we'll set up a call.</dd></div>
      </dl>
    </div>
  );
}
