import { memo } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { COMPAT } from '../../data/content';
import { formatRelativeTime } from '../../utils/formatters';

function RequestCard({ request, manageable, onToggleStatus, onEdit, onDelete }) {
  const fulfilled = request.status === 'Fulfilled';
  return (
    <article className={`card request-card ${fulfilled ? 'is-fulfilled' : ''}`}>
      <div className="flex items-center justify-between">
        <h3 className="mb-0">{request.patient}</h3>
        <span className={`badge ${request.urgency === 'Critical' ? 'badge-urgent' : ''}`}>{request.urgency}</span>
      </div>
      <p className="muted" style={{ marginTop: '0.4rem' }}>{request.hospital} · {request.city} · {formatRelativeTime(request.createdAt)}</p>
      <div className="flex gap-sm items-center" style={{ margin: '0.4rem 0', flexWrap: 'wrap' }}>
        <span className="badge">{request.bloodGroup}</span>
        <span className="muted">{request.units} unit(s) needed</span>
        {fulfilled && <span className="badge badge-success">Fulfilled</span>}
        {request.isSample && <span className="badge badge-sample">Sample</span>}
      </div>
      <p className="muted compat-line">Can receive from: {COMPAT[request.bloodGroup]?.from.join(', ')}</p>

      <div className="card-actions">
        {!fulfilled && (request.isSample
          ? <span className="muted">Calling disabled for samples</span>
          : <a href={`tel:${request.contact}`} className="btn btn-primary btn-sm">Call to help</a>)}
        {!fulfilled && <Link to={`/donors?group=${encodeURIComponent(request.bloodGroup)}`} className="btn btn-ghost btn-sm">Find {request.bloodGroup} donors</Link>}
      </div>

      {manageable && (
        <div className="card-actions manage-row" aria-label={`Manage request for ${request.patient}`}>
          <Button variant="ghost" size="sm" onClick={() => onToggleStatus(request)}>{fulfilled ? 'Reopen' : 'Mark fulfilled'}</Button>
          <Button variant="ghost" size="sm" onClick={() => onEdit(request)}>Edit</Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(request)}>Delete</Button>
        </div>
      )}
    </article>
  );
}

export default memo(RequestCard);
