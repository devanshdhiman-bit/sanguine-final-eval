import { useMemo, useState } from 'react';
import PageHero from '../components/PageHero';
import SearchBar from '../components/SearchBar';
import Accordion from '../components/Accordion';
import EmptyState from '../components/EmptyState';
import { FAQS } from '../data/content';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function FAQPage() {
  useDocumentTitle('FAQ');
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const q = query.toLowerCase();
    return FAQS.filter((f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q));
  }, [query]);

  return (
    <>
      <PageHero center eyebrow="FAQ" title="Frequently asked questions">
        <div style={{ maxWidth: 420, margin: '1rem auto 0', textAlign: 'left' }}>
          <SearchBar label="Search questions" placeholder="Search questions…" onSearch={setQuery} delay={200} />
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          {results.length ? <Accordion key={query} items={results} /> : <EmptyState title="No matching questions">Try a different word, or ask us on the Contact page.</EmptyState>}
        </div>
      </section>
    </>
  );
}
