import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import StatCard from '../../components/StatCard';
import Loading from '../../components/Loading';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useAsync } from '../../hooks/useAsync';
import { fetchStats } from '../../features/dashboard/statsService';
import { clearAppData } from '../../services/storage';
import { isRestMode } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

function GroupBarChart({ groupCounts }) {
  const max = Math.max(...groupCounts.map((g) => g.count), 1);
  // Start bars at height 0, then set the real height after mount so the CSS transition animates them.
  const [grown, setGrown] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setGrown(true)); return () => cancelAnimationFrame(id); }, []);
  return (
    <div role="img" aria-label={`Donors by blood group: ${groupCounts.map((g) => `${g.group} ${g.count}`).join(', ')}`}>
      <div className="bar-chart">
        {groupCounts.map((g) => (
          <div key={g.group} className="bar" style={{ height: grown ? `${(g.count / max) * 100}%` : 0 }}><span>{g.count}</span></div>
        ))}
      </div>
      <div className="bar-labels">{groupCounts.map((g) => <span key={g.group}>{g.group}</span>)}</div>
    </div>
  );
}

// Donut: share of blood requests marked Fulfilled. pathLength=100 lets us use percentages directly.
function FulfilmentDonut({ fulfilled, total }) {
  const pct = total ? Math.round((fulfilled / total) * 100) : 0;
  return (
    <div className="donut-wrap" style={{ width: 180, height: 180, marginInline: 'auto' }} role="img" aria-label={`${fulfilled} of ${total} requests fulfilled`}>
      <svg width="180" height="180" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-line)" strokeWidth="3" />
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--color-primary)" strokeWidth="3" pathLength="100" strokeDasharray={`${pct} ${100 - pct}`} strokeLinecap="round" transform="rotate(-90 18 18)" />
      </svg>
      <div className="center-label"><b>{pct}%</b><span className="muted">fulfilled</span></div>
    </div>
  );
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const { data: s, loading, error, reload } = useAsync(fetchStats, []);
  const [confirmReset, setConfirmReset] = useState(false);

  const resetDemo = () => { clearAppData(); window.location.assign('/login'); }; // full reload re-seeds everything

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (loading && !s) return <Loading label="Loading dashboard…" />;

  return (
    <>
      <div className="card mb-lg">
        {user.donorId ? (
          <div className="flex items-center justify-between wrap gap-sm">
            <div><h2 className="h3 mb-0">Your donor profile is live</h2><p className="muted mb-0">Manage availability, edit details or delete it.</p></div>
            <Button to="/dashboard/profile" size="sm">Open my profile</Button>
          </div>
        ) : (
          <div className="flex items-center justify-between wrap gap-sm">
            <div><h2 className="h3 mb-0">You don’t have a donor profile yet</h2><p className="muted mb-0">Complete it to appear in donor search results.</p></div>
            <Button to="/register-donor" size="sm">Complete Donor Profile</Button>
          </div>
        )}
      </div>

      <div className="card mb-lg">
        <h2 className="h3">Quick actions</h2>
        <div className="quick-actions">
          <Link to="/donors" className="btn btn-ghost btn-sm"><span aria-hidden="true">🔍</span> Find a Donor</Link>
          <Link to="/requests" className="btn btn-ghost btn-sm"><span aria-hidden="true">🚨</span> Post a Request</Link>
          <Link to="/camps" className="btn btn-ghost btn-sm"><span aria-hidden="true">📅</span> Register for a Camp</Link>
          <Link to="/dashboard/profile" className="btn btn-primary btn-sm"><span aria-hidden="true">🩸</span> My Profile</Link>
        </div>
      </div>

      <div className="dash-grid">
        <StatCard value={s.totalDonors} label="Total donors" />
        <StatCard value={s.availableDonors} label="Available donors" />
        <StatCard value={s.openRequests} label="Open requests" />
        <StatCard value={s.upcomingCamps} label="Upcoming camps" />
      </div>

      <div className="grid grid-2 mt-lg">
        <div className="card chart-card"><h2 className="h3">Donors by blood group</h2><GroupBarChart groupCounts={s.groupCounts} /></div>
        <div className="card chart-card"><h2 className="h3">Request fulfilment</h2><FulfilmentDonut fulfilled={s.fulfilledRequests} total={s.totalRequests} />
          <p className="muted text-center" style={{ marginTop: '0.8rem' }}>{s.fulfilledRequests} of {s.totalRequests} requests marked fulfilled · {s.seatsFilled}/{s.seatsTotal} camp seats filled</p>
        </div>
      </div>

      <div className="grid grid-2 mt-lg">
        <div className="card">
          <h2 className="h3">Recent requests</h2>
          {s.recentRequests.length === 0 ? <EmptyState title="No requests yet">Posted requests will show up here.</EmptyState> : (
            <div className="table-wrap">
              <table className="dash-table">
                <thead><tr><th scope="col">Patient</th><th scope="col">Group</th><th scope="col">Hospital</th><th scope="col">Status</th></tr></thead>
                <tbody>
                  {s.recentRequests.map((r) => (
                    <tr key={r.id}><td>{r.patient}</td><td>{r.bloodGroup}</td><td>{r.hospital}</td>
                      <td><span className={`badge ${r.status === 'Fulfilled' ? 'badge-success' : r.urgency === 'Critical' ? 'badge-urgent' : ''}`}>{r.status === 'Fulfilled' ? 'Fulfilled' : r.urgency}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <h2 className="h3">Upcoming camps</h2>
          {s.upcomingCampList.length === 0 ? <EmptyState title="No camps scheduled">Check back soon.</EmptyState> : (
            <div className="grid" style={{ gap: '0.8rem' }}>
              {s.upcomingCampList.map((c) => (
                <div key={c.id} className="mini-card">
                  <span className="badge">{formatDate(c.date, { day: 'numeric', month: 'short' })}</span>
                  <strong>{c.title}</strong>
                  <span className="muted">{c.venue} · {c.registered}/{c.seats} seats</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card mt-lg">
        <h2 className="h3">Recent activity</h2>
        {s.activity.length === 0 ? <EmptyState title="Nothing yet">Activity appears as people register and post requests.</EmptyState> : (
          <ul className="activity-list">
            {s.activity.map((a) => (
              <li key={`${a.type}-${a.id}`}>
                <span className={`dot dot-${a.type}`} aria-hidden="true" />
                <span>{a.text}{a.sample && <span className="badge badge-sample">sample</span>}</span>
                <time dateTime={a.at} className="muted">{formatRelativeTime(a.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card mt-lg demo-tools">
        <h2 className="h3">Demo tools</h2>
        {isRestMode
          ? <p className="muted mb-0">You are using the mock REST API. Reset its data with <code>npm run api:reset</code>.</p>
          : <><p className="muted">Everything here lives in this browser. Reset to restore the original sample data and sign out.</p><Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>Reset demo data</Button></>}
      </div>

      <ConfirmDialog open={confirmReset} title="Reset all demo data?" message="This deletes every donor, request, registration and account you created in this browser and restores the samples." confirmLabel="Reset" onConfirm={resetDemo} onCancel={() => setConfirmReset(false)} />
    </>
  );
}
