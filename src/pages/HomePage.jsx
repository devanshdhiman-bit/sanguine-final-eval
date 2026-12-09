import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import Reveal from '../components/Reveal';
import StatCard from '../components/StatCard';
import AnimatedNumber from '../components/AnimatedNumber';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { fetchStats } from '../features/dashboard/statsService';
import { banksApi } from '../services/api';
import { session } from '../services/storage';

const STEPS = [
  ['01', 'Register', 'Create a donor profile with your blood group and city.'],
  ['02', 'Get matched', 'Recipients and hospitals find you by group, city and availability.'],
  ['03', 'Confirm eligibility', 'Check age, weight and health guidelines before you donate.'],
  ['04', 'Donate', 'Visit a camp or blood bank and complete your donation.'],
  ['05', 'Track impact', 'See your donation history and the camps you have joined.'],
];

const TESTIMONIALS = [
  ['RK', 'Recipient’s family', '“I got three donor calls within twenty minutes of posting a request for my father. That speed made all the difference.”'],
  ['AS', 'Regular donor', '“Sanguine reminds me exactly when I’m eligible to donate again. I’ve never missed a cycle since joining.”'],
  ['NR', 'Camp organizer', '“Coordinating camps used to mean spreadsheets and phone trees. Now our sign-ups happen right on the platform.”'],
];

// Dismissible banner. Whether it was dismissed is remembered for this tab only (sessionStorage).
function EmergencyBar({ criticalCount }) {
  const [dismissed, setDismissed] = useState(() => session.read('bc_bar_dismissed', false));
  if (!criticalCount || dismissed) return null;
  const dismiss = () => { session.write('bc_bar_dismissed', true); setDismissed(true); };
  return (
    <div className="emergency-bar">
      <div className="container">
        <span><span aria-hidden="true">🚨</span> <strong>{criticalCount} critical request{criticalCount === 1 ? '' : 's'}</strong> open in the demo data.</span>
        <span className="bar-actions">
          <Button to="/requests" size="sm">View requests</Button>
          <button type="button" className="bar-dismiss" onClick={dismiss} aria-label="Dismiss banner">×</button>
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  useDocumentTitle('');
  const stats = useAsync(fetchStats, []);
  const banks = useAsync(() => banksApi.list({ limit: 3 }), []);
  const s = stats.data;

  return (
    <>
      <EmergencyBar criticalCount={s?.criticalOpen} />

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Smart Blood Donation Network</span>
            <h1>Connecting every drop<br />to every life.</h1>
            <p className="lead">Sanguine links donors, recipients, hospitals and blood banks on a single, fast platform — a demo of how the next request for blood could find an answer in minutes.</p>
            <div className="hero-cta">
              <Button to="/register-donor">Become a Donor</Button>
              <Button to="/requests" variant="ghost">Request Blood</Button>
            </div>
            <div className="hero-stats">
              <div className="stat"><b><AnimatedNumber value={s?.totalDonors ?? 0} /></b><span>Demo donor profiles</span></div>
              <div className="stat"><b><AnimatedNumber value={s?.totalRequests ?? 0} /></b><span>Demo blood requests</span></div>
              <div className="stat"><b><AnimatedNumber value={s?.totalBanks ?? 0} /></b><span>Sample blood banks</span></div>
            </div>
          </div>
          <div className="drop-scene" aria-hidden="true">
            <svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="heroDrop" x1="60" y1="20" x2="260" y2="340" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#D90429" /><stop offset="1" stopColor="#8B0015" />
                </linearGradient>
              </defs>
              <circle cx="160" cy="190" r="140" fill="#F8F9FA" />
              <path className="floaty" d="M160 40C160 40 90 165 90 220C90 267 120 300 160 300C200 300 230 267 230 220C230 165 160 40 160 40Z" fill="url(#heroDrop)" />
              <path d="M132 220C132 238 145 252 160 252" stroke="rgba(255,255,255,0.55)" strokeWidth="8" strokeLinecap="round" fill="none" />
            </svg>
            <svg className="pulse-rule" viewBox="0 0 300 40" xmlns="http://www.w3.org/2000/svg">
              <path className="line" d="M0 20H90L105 6L120 34L135 20H300" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Right now</span>
            <h2>The network at a glance</h2>
          </div>
          {stats.error ? <ErrorState message={stats.error.message} onRetry={stats.reload} /> : (
            <div className="grid grid-4">
              <StatCard value={s?.totalDonors ?? 0} label="Demo donor profiles" />
              <StatCard value={s?.openRequests ?? 0} label="Open blood requests" />
              <StatCard value={s?.totalBanks ?? 0} label="Sample blood banks" />
              <StatCard value={s?.upcomingCamps ?? 0} label="Upcoming camps" />
            </div>
          )}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="flex justify-between items-center section-header" style={{ width: '100%', maxWidth: 'none' }}>
            <div><span className="eyebrow">Sample listings</span><h2 className="mb-0">Featured blood banks</h2></div>
            <Button to="/blood-banks" variant="ghost" size="sm">View all →</Button>
          </div>
          {banks.loading && !banks.data ? <Loading label="Loading blood banks…" /> : banks.error ? <ErrorState message={banks.error.message} onRetry={banks.reload} /> : (
            <div className="grid grid-3">
              {banks.data.items.map((b) => (
                <Reveal key={b.id} className="card">
                  <h3>{b.name}</h3>
                  <p className="muted">{b.address}</p>
                  <span className={`badge ${b.hours.includes('24/7') ? 'badge-success' : ''}`}>{b.hours}</span>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header"><span className="eyebrow">How it works</span><h2>From sign-up to saving a life</h2></div>
          <div className="timeline">
            {STEPS.map(([idx, title, text]) => (
              <Reveal key={idx} className="timeline-step"><div className="idx">{idx}</div><h3>{title}</h3><p className="muted mb-0">{text}</p></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header text-center" style={{ marginInline: 'auto' }}>
            <span className="eyebrow">Voices</span>
            <h2>Stories from the network</h2>
            <p className="muted">Illustrative sample stories written for this demo — not real testimonials.</p>
          </div>
          <div className="grid grid-3">
            {TESTIMONIALS.map(([ini, role, quote]) => (
              <Reveal key={ini} className="testimonial"><p>{quote}</p><div className="who"><div className="avatar" aria-hidden="true">{ini}</div><div className="muted">{role} (sample)</div></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band" style={{ maxWidth: 900 }}>
            <h2>One donation can support up to three lives.</h2>
            <p style={{ maxWidth: '50ch', marginInline: 'auto' }}>Blood components (red cells, plasma, platelets) can be given to different patients. It takes a couple of minutes to create a donor profile here.</p>
            <div className="hero-cta" style={{ justifyContent: 'center' }}>
              <Link to="/register-donor" className="btn btn-primary">Join as a Donor</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
