import { memo } from 'react';
import Button from '../../components/Button';
import { formatDate } from '../../utils/formatters';

function CampCard({ camp, alreadyRegistered, isAuthenticated, onRegister }) {
  const full = camp.registered >= camp.seats;
  const pct = Math.min(100, Math.round((camp.registered / camp.seats) * 100));

  let action;
  if (alreadyRegistered) action = <Button variant="ghost" size="sm" disabled>Registered ✓</Button>;
  else if (full) action = <Button variant="ghost" size="sm" disabled>Camp Full</Button>;
  else if (!isAuthenticated) action = <Button to="/login" state={{ from: '/camps' }} size="sm">Log in to register</Button>;
  else action = <Button size="sm" onClick={() => onRegister(camp)}>Register for Camp</Button>;

  return (
    <article className="card camp-card">
      <span className="badge">{formatDate(camp.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
      <h3>{camp.title}</h3>
      <p className="muted mb-0"><span aria-hidden="true">📍</span> {camp.venue}</p>
      <p className="muted mb-0">Organized by {camp.organizer}</p>
      <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={camp.seats} aria-valuenow={camp.registered} aria-label={`${camp.title} seats filled`}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="muted" style={{ margin: '0.4rem 0' }}>{camp.registered}/{camp.seats} seats filled</p>
      {action}
    </article>
  );
}

export default memo(CampCard);
