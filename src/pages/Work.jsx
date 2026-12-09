import { PageHeader } from "../components/ui.jsx";
import { CaseCard, CtaBand } from "../components/Blocks.jsx";
import { CASES } from "../content/cases.js";

export default function Work() {
  return (
    <>
      <PageHeader
        idx="01" label="Work"
        title="Two projects, in detail."
        deck="A client system for Ventura Forward that its team uses every day, and our own newsroom, Pier and Point. The first is private, so it's described rather than linked. The second you can open today."
      />
      <section className="wrap work-list">
        {CASES.map((c) => (
          <div key={c.id} className="reveal"><CaseCard c={c} headingLevel={2} /></div>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
