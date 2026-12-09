import { memo } from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';

// React.memo: skip re-rendering this card unless its `donor` prop actually changed.
// Matters here because the parent re-renders on every filter keystroke / "load more".
function DonorCard({ donor }) {
  return (
    <article className="card donor-card">
      <span className="badge bg-tag">{donor.bloodGroup}</span>
      <h3>{donor.name}</h3>
      <div className="meta">
        <span><span aria-hidden="true">📍</span> {donor.city}</span>
        <span><span aria-hidden="true">🩸</span> {donor.donationsCount || 0} donations</span>
      </div>
      <p className="muted mb-0">Last donation: {donor.lastDonation ? formatDate(donor.lastDonation) : 'No record yet'}</p>
      <div className="flex gap-sm" style={{ marginTop: '0.4rem', flexWrap: 'wrap' }}>
        <span className={`badge ${donor.available ? 'badge-success' : ''}`}>{donor.available ? 'Available now' : 'Currently unavailable'}</span>
        {donor.isSample && <span className="badge badge-sample">Sample profile</span>}
      </div>
      <div className="card-actions">
        <Link to={`/donors/${donor.id}`} className="btn btn-ghost btn-sm">View profile</Link>
        {donor.isSample ? (
          <span className="muted">Contact disabled for samples</span>
        ) : (
          <a href={`tel:+91${donor.phone}`} className="btn btn-primary btn-sm">Contact donor</a>
        )}
      </div>
    </article>
  );
}

export default memo(DonorCard);
