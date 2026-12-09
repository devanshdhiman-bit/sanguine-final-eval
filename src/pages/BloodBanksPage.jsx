import { useMemo, useState } from 'react';
import PageHero from '../components/PageHero';
import SearchBar from '../components/SearchBar';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import DemoNotice from '../components/DemoNotice';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { banksApi } from '../services/api';
import { BLOOD_GROUPS } from '../utils/constants';

export default function BloodBanksPage() {
  useDocumentTitle('Blood banks');
  const { data, loading, error, reload } = useAsync(() => banksApi.list(), []);
  const [text, setText] = useState('');
  const [group, setGroup] = useState('');
  const [open24, setOpen24] = useState(false);

  // The whole list is small, so we filter it in memory. useMemo recomputes only when an input changes.
  const banks = useMemo(() => {
    const q = text.toLowerCase();
    return (data?.items || []).filter(
      (b) => (!q || `${b.name} ${b.address}`.toLowerCase().includes(q)) && (!group || b.groups.includes(group)) && (!open24 || b.hours.includes('24/7'))
    );
  }, [data, text, group, open24]);

  return (
    <>
      <PageHero eyebrow="Blood Banks" title="Blood bank directory" lead="Sample contact details, hours and groups to show how a directory could work." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <DemoNotice>These are made-up sample listings, and the groups shown are illustrative — not live stock. For real availability use the Government of India’s <a href="https://www.eraktkosh.in" target="_blank" rel="noopener noreferrer">e-RaktKosh</a> portal or call the blood bank.</DemoNotice>

          <div className="filter-bar card" role="search" aria-label="Blood bank filters">
            <SearchBar label="Name or area" placeholder="e.g. Mohali" onSearch={setText} />
            <div className="field">
              <label htmlFor="bankGroup">Group listed</label>
              <select id="bankGroup" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">Any group</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="field field-checkbox">
              <div className="checkbox-row">
                <input type="checkbox" id="open24" checked={open24} onChange={(e) => setOpen24(e.target.checked)} />
                <label htmlFor="open24" style={{ margin: 0 }}>24/7 only</label>
              </div>
            </div>
          </div>

          {error ? <ErrorState message={error.message} onRetry={reload} />
            : loading && !data ? <Loading label="Loading blood banks…" />
            : banks.length === 0 ? <EmptyState title="No blood banks match">Try clearing a filter.</EmptyState>
            : (
              <div className="grid grid-2">
                {banks.map((b) => (
                  <article key={b.id} className="card bank-card">
                    <div className="flex items-center justify-between">
                      <h3 className="mb-0">{b.name}</h3>
                      <span className={`badge ${b.hours.includes('24/7') ? 'badge-success' : ''}`}>{b.hours}</span>
                    </div>
                    <p className="muted mb-0"><span aria-hidden="true">📍</span> {b.address}</p>
                    <p className="muted mb-0"><span aria-hidden="true">📞</span> {b.phone} <span className="badge badge-sample">Sample number</span></p>
                    <div className="flex gap-sm wrap" style={{ marginTop: '0.4rem' }}>
                      {b.groups.map((g) => <span key={g} className="badge">{g}</span>)}
                    </div>
                  </article>
                ))}
              </div>
            )}
        </div>
      </section>
    </>
  );
}
