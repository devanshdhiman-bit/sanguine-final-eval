import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import SearchBar from '../components/SearchBar';
import Dropdown from '../components/Dropdown';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import DonorCard from '../features/donors/DonorCard';
import { DONOR_SORTS, listDonors } from '../features/donors/donorService';
import { usePaginatedList } from '../hooks/usePaginatedList';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { BLOOD_GROUPS } from '../utils/constants';

export default function FindDonorsPage() {
  useDocumentTitle('Find a donor');
  // The blood group lives in the URL (?group=B%2B) so links from requests can pre-filter.
  const [params, setParams] = useSearchParams();
  const group = params.get('group') || '';
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortKey, setSortKey] = useState('newest');

  const { items, total, loading, error, hasMore, loadMore, reload } = usePaginatedList(
    (page) => listDonors({ group, name, city, availableOnly, sortKey, page }),
    [group, name, city, availableOnly, sortKey]
  );

  const setGroup = (value) => setParams(value ? { group: value } : {}, { replace: true });
  const clearFilters = () => { setParams({}, { replace: true }); setAvailableOnly(false); };

  return (
    <>
      <PageHero eyebrow="Find a Donor" title="Search the donor network" lead="Filter by blood group, name, city, and availability. Profiles here are demo data." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="filter-bar card" role="search" aria-label="Donor filters">
            <div className="field">
              <label htmlFor="filterGroup">Blood group</label>
              <select id="filterGroup" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">All groups</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <SearchBar label="Name" placeholder="e.g. Aarav" onSearch={setName} />
            <SearchBar label="City" placeholder="e.g. Mohali" onSearch={setCity} />
            <div className="field field-checkbox">
              <div className="checkbox-row">
                <input type="checkbox" id="filterAvailable" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                <label htmlFor="filterAvailable" style={{ margin: 0 }}>Available only</label>
              </div>
            </div>
          </div>

          <div className="results-bar">
            <p className="muted mb-0" aria-live="polite">{loading && !items.length ? 'Searching…' : `Showing ${items.length} of ${total} donor${total === 1 ? '' : 's'}`}</p>
            <Dropdown label={`Sort: ${DONOR_SORTS[sortKey].label}`} align="right"
              items={Object.entries(DONOR_SORTS).map(([key, s]) => ({ key, label: s.label, active: key === sortKey, onSelect: () => setSortKey(key) }))} />
          </div>

          {error ? (
            <ErrorState message={error.message} onRetry={reload} />
          ) : loading && !items.length ? (
            <Loading label="Loading donors…" />
          ) : items.length === 0 ? (
            <EmptyState title="No donors match those filters" action={<Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>}>
              Try widening your search, or register as a donor yourself.
            </EmptyState>
          ) : (
            <>
              <div className="grid grid-3">
                {items.map((d) => <DonorCard key={d.id} donor={d} />)}
              </div>
              {hasMore && (
                <div className="text-center mt-lg">
                  <Button variant="ghost" onClick={loadMore} loading={loading}>Load more donors</Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
