import { NAV, SITE } from "../content/site.js";
import { CASES } from "../content/cases.js";
import { Mark } from "./Nav.jsx";

export default function Footer() {
  return (
    <footer className="footer" data-snap-end>
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <a href="/" className="footer__mark" aria-label="OVLK / TECH home"><Mark /></a>
          <p className="footer__blurb">
            The software and web division of{" "}
            <a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" className="link">Overlook Strategy</a>,
            based in Ventura, California.
          </p>
        </div>

        <div className="footer__col">
          <p className="footer__label">Pages</p>
          <ul>
            <li><a href="/" className="link">Home</a></li>
            {NAV.map((n) => <li key={n.path}><a href={n.path} className="link">{n.label}</a></li>)}
          </ul>
        </div>

        <div className="footer__col">
          <p className="footer__label">Case studies</p>
          <ul>
            {CASES.map((c) => <li key={c.id}><a href={c.path} className="link">{c.client}</a></li>)}
          </ul>
        </div>

        <div className="footer__col">
          <p className="footer__label">Contact</p>
          <ul>
            <li><a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a></li>
            <li><a href={SITE.parentUrl} target="_blank" rel="noopener noreferrer" className="link">overlookstrategy.com ↗</a></li>
          </ul>
        </div>
      </div>

      <div className="wrap footer__base">
        <span>© 2026 · Overlook Tech · Overlook Strategy</span>
        <span>{SITE.coords}</span>
      </div>
    </footer>
  );
}
