import { useState } from 'react';
import PageHero from '../components/PageHero';
import { COMPAT } from '../data/content';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function CompatibilityPage() {
  useDocumentTitle('Blood compatibility');
  const [selected, setSelected] = useState(null);

  return (
    <>
      <PageHero eyebrow="Blood Compatibility" title="Who can donate to whom" lead="Select any blood group to highlight its donation and recipient matches." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <p className="demo-notice" role="note">General educational information about red-cell compatibility — not medical advice. Plasma and platelet compatibility differ, and hospitals always cross-match blood before transfusion.</p>
          <div className="compat-table-wrap">
            <table className="compat">
              <caption className="visually-hidden">Blood group compatibility for red blood cells</caption>
              <thead><tr><th scope="col">Blood group</th><th scope="col">Can donate to</th><th scope="col">Can receive from</th></tr></thead>
              <tbody>
                {Object.entries(COMPAT).map(([group, { to, from }]) => (
                  <tr key={group} className={selected === group ? 'active-row' : ''}>
                    <th scope="row">
                      <button type="button" className="group-btn" aria-pressed={selected === group} onClick={() => setSelected(group)}>
                        <span className="badge">{group}</span>
                      </button>
                    </th>
                    <td>{to.join(', ')}</td>
                    <td>{from.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected && (
            <div className="grid grid-2 mt-lg" aria-live="polite">
              <div className="card"><h3>{selected} can donate to</h3><div className="flex gap-sm wrap">{COMPAT[selected].to.map((g) => <span key={g} className="badge badge-success">{g}</span>)}</div></div>
              <div className="card"><h3>{selected} can receive from</h3><div className="flex gap-sm wrap">{COMPAT[selected].from.map((g) => <span key={g} className="badge">{g}</span>)}</div></div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
