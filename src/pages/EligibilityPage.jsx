import { useMemo, useState } from 'react';
import PageHero from '../components/PageHero';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { ELIGIBILITY_CARDS } from '../data/content';
import { ELIGIBILITY } from '../utils/constants';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

// Quick self-check against three general rules. Educational only - staff decide on the day.
function EligibilityChecker() {
  const [form, setForm] = useState({ age: '', weight: '', days: '' });
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const result = useMemo(() => {
    if (!form.age || !form.weight) return null;
    const age = Number(form.age);
    const weight = Number(form.weight);
    const issues = [];
    if (age < ELIGIBILITY.minAge || age > ELIGIBILITY.maxAge) issues.push(`Donors are usually aged ${ELIGIBILITY.minAge}–${ELIGIBILITY.maxAge}.`);
    if (weight < ELIGIBILITY.minWeight) issues.push(`A body weight of at least about ${ELIGIBILITY.minWeight} kg is usually required.`);
    if (form.days !== '' && Number(form.days) < ELIGIBILITY.intervalDays) issues.push(`Whole-blood donors usually wait about ${ELIGIBILITY.intervalDays} days between donations.`);
    return issues;
  }, [form]);

  return (
    <div className="card checker mt-lg">
      <h3>Quick self-check</h3>
      <p className="muted">Three general criteria only. This is not a medical assessment.</p>
      <div className="form-row three">
        <FormField label="Age" name="age" type="number" inputMode="numeric" value={form.age} onChange={set} />
        <FormField label="Weight (kg)" name="weight" type="number" inputMode="numeric" value={form.weight} onChange={set} />
        <FormField label="Days since last donation" hint="(optional)" name="days" type="number" inputMode="numeric" min="0" value={form.days} onChange={set} />
      </div>
      <div aria-live="polite">
        {result && result.length === 0 && <p className="checker-ok">On these three points you may be eligible. Staff will confirm on the day.</p>}
        {result && result.length > 0 && (
          <ul className="bullet-list checker-issues">{result.map((r) => <li key={r}>{r}</li>)}</ul>
        )}
      </div>
    </div>
  );
}

export default function EligibilityPage() {
  useDocumentTitle('Eligibility');
  return (
    <>
      <PageHero eyebrow="Eligibility" title="Can you donate blood?" lead="General guidelines below — always follow your local blood bank's medical screening on the day." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="grid grid-3">
            {ELIGIBILITY_CARDS.map((c) => (
              <article key={c.title} className="card"><h3>{c.title}</h3><p className="muted mb-0">{c.text}</p></article>
            ))}
          </div>
          <EligibilityChecker />
          <div className="cta-band mt-lg" style={{ maxWidth: 900 }}>
            <h2>Ready when you are</h2>
            <p>If the above sounds like you, register in under two minutes.</p>
            <Button to="/register-donor">Register as a Donor</Button>
          </div>
        </div>
      </section>
    </>
  );
}
