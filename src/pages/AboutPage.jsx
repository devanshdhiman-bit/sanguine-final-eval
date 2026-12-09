import PageHero from '../components/PageHero';
import Button from '../components/Button';
import Reveal from '../components/Reveal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function AboutPage() {
  useDocumentTitle('About');
  return (
    <>
      <PageHero eyebrow="About Sanguine" title="Built so no request for blood goes unanswered." lead="Sanguine began as a front-end engineering project with one goal: shorten the distance between someone who can give blood and someone who urgently needs it." />

      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: 'center' }}>
          <Reveal>
            <h2>Our mission</h2>
            <p>Blood cannot be manufactured — it can only come from another person, at the right time, in the right place. Sanguine explores how a single portal could help donors, recipients, hospitals and blood banks share information and make that match happen faster.</p>
            <p>Every feature, from availability toggles to the blood-request feed, exists to remove friction between “someone needs blood” and “someone gives it.”</p>
          </Reveal>
          <Reveal className="card">
            <h3>What we stand for</h3>
            <ul className="bullet-list">
              <li>Speed — every minute matters when blood is needed.</li>
              <li>Transparency — clear eligibility and compatibility information.</li>
              <li>Accessibility — a portal that works on any device, for anyone.</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header"><span className="eyebrow">Good to know</span><h2>Why this matters</h2></div>
          <div className="grid grid-3">
            <Reveal className="card"><h3>1 donation</h3><p className="muted mb-0">Can help more than one patient, because blood is separated into components.</p></Reveal>
            <Reveal className="card"><h3>Constant need</h3><p className="muted mb-0">Hospitals need a steady supply because donated blood can only be stored for a limited time.</p></Reveal>
            <Reveal className="card"><h3>56 days</h3><p className="muted mb-0">The typical interval before a whole-blood donor is eligible again.</p></Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container text-center">
          <h2>A Front-End Engineering-II project</h2>
          <p style={{ maxWidth: '60ch', marginInline: 'auto' }}>
            Built with React, React Router, Hooks and Context, plain CSS (Grid, Flexbox, custom properties), a REST-style data layer (localStorage or a mock JSON Server API) and Jest + React Testing Library tests. No real backend — all data is demo data.
          </p>
          <Button to="/contact" className="mt-lg">Get in touch</Button>
        </div>
      </section>
    </>
  );
}
