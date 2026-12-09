import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loading from '../../components/Loading';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import { useAsync } from '../../hooks/useAsync';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { deleteDonor, getDonor, setDonorAvailability } from '../../features/donors/donorService';
import { listMyRegistrations } from '../../features/camps/campService';
import { formatDate, nextEligibleDate } from '../../utils/formatters';

// "My donor profile": availability toggle (PATCH), edit link (PUT form), delete (DELETE).
export default function DashboardProfile() {
  const { user, linkDonor } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  // A missing donor (e.g. deleted) resolves to null instead of an error.
  const donor = useAsync(() => (user.donorId ? getDonor(user.donorId).catch((e) => (e.status === 404 ? null : Promise.reject(e))) : Promise.resolve(null)), [user.donorId]);
  const regs = useAsync(() => listMyRegistrations(user.email), [user.email]);

  if (donor.error) return <ErrorState message={donor.error.message} onRetry={donor.reload} />;
  if (donor.loading && donor.data === null && user.donorId) return <Loading label="Loading your profile…" />;

  const d = donor.data;
  if (!d) {
    return (
      <EmptyState title="No donor profile yet" action={<Button to="/register-donor" size="sm">Create my donor profile</Button>}>
        Create one to appear in donor search results.
      </EmptyState>
    );
  }

  const next = nextEligibleDate(d.lastDonation);
  const activeRegs = (regs.data || []).filter((r) => r.status !== 'Cancelled');

  const toggle = async () => {
    try { await setDonorAvailability(d.id, !d.available); showToast(d.available ? 'You are now hidden from “available” searches.' : 'You are now shown as available.', 'success'); donor.reload(); }
    catch (e) { showToast(e.message, 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await deleteDonor(d.id);
      linkDonor(null);
      showToast('Your donor profile was deleted.', 'success');
      navigate('/dashboard');
    } catch (e) { showToast(e.message, 'error'); setBusy(false); setConfirming(false); }
  };

  return (
    <>
      <div className="card mb-lg">
        <div className="flex items-center justify-between wrap gap-sm">
          <div>
            <h2 className="h3 mb-0">{d.name}</h2>
            <div className="status-row" style={{ marginTop: '0.5rem' }}>
              <span className="badge">{d.bloodGroup}</span>
              <span className="muted"><span aria-hidden="true">📍</span> {d.city}</span>
              <span className={`badge ${d.available ? 'badge-success' : ''}`}>{d.available ? 'Available to donate' : 'Currently unavailable'}</span>
            </div>
          </div>
          <div className="row-actions">
            <Button variant="ghost" size="sm" onClick={toggle}>{d.available ? 'Mark unavailable' : 'Mark available'}</Button>
            <Button to={`/donors/${d.id}/edit`} variant="ghost" size="sm">Edit</Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>Delete</Button>
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2 className="h3">Donation record</h2>
          <dl className="detail-list">
            <div><dt>Donations recorded</dt><dd>{d.donationsCount || 0}</dd></div>
            <div><dt>Last donation</dt><dd>{d.lastDonation ? formatDate(d.lastDonation) : 'No record yet'}</dd></div>
            {next && <div><dt>Usual next eligible date</dt><dd>{formatDate(next)} <span className="muted">(general guideline)</span></dd></div>}
          </dl>
          <p className="muted mb-0">These numbers come from what you entered. Sanguine does not verify donations.</p>
        </div>
        <div className="card">
          <h2 className="h3">My camp registrations</h2>
          {regs.loading && !regs.data ? <Loading label="Loading…" /> : activeRegs.length === 0 ? (
            <EmptyState title="No active registrations" action={<Button to="/camps" variant="ghost" size="sm">Browse camps</Button>}>You haven’t joined a camp yet.</EmptyState>
          ) : (
            <ul className="activity-list">
              {activeRegs.map((r) => <li key={r.id}><span className="dot dot-camp" aria-hidden="true" /><span>{r.campTitle} <span className="muted">· {r.status}</span></span></li>)}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog open={confirming} title="Delete your donor profile?" message="You will disappear from donor search results. You can register again later." busy={busy} onConfirm={remove} onCancel={() => setConfirming(false)} />
    </>
  );
}
