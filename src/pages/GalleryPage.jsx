import { useMemo, useState } from 'react';
import PageHero from '../components/PageHero';
import Tabs from '../components/Tabs';
import { GALLERY } from '../data/content';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TAGS = ['All', ...new Set(GALLERY.map((g) => g.tag))];

export default function GalleryPage() {
  useDocumentTitle('Gallery');
  const [tag, setTag] = useState('All');
  const items = useMemo(() => (tag === 'All' ? GALLERY : GALLERY.filter((g) => g.tag === tag)), [tag]);

  const grid = (
    <ul className="gallery-grid">
      {items.map((g) => (
        <li key={g.id} className="gallery-item">
          <div className="ph" role="img" aria-label={`Placeholder image: ${g.label}`}>{g.tag}</div>
          <div className="cap">{g.label}</div>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <PageHero eyebrow="Gallery" title="Moments from the movement" lead="Camps, volunteers, hospitals, and drives. These tiles are placeholders — add real, consented photos in public/images." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Tabs label="Filter gallery by category" value={tag} onChange={setTag} tabs={TAGS.map((t) => ({ id: t, label: t, content: grid }))} />
        </div>
      </section>
    </>
  );
}
