import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deleteDonor, getDonor, setDonorAvailability } from '../features/donors/donorService';
import { canManage } from '../utils/permissions';
import { formatDate, nextEligibleDate } from '../utils/formatters';

// Dynamic route: /donors/:donorId  -> useParams() gives us the id from the URL.
export default function DonorDetailPage() {
  const { donorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { data: donor, loading, error, reload } = useAsync(() => getDonor(donorId), [donorId]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  useDocumentTitle(donor ? donor.name : 'Donor profile');

  if (loading && !donor) return <div className="container section"><Loading label="Loading donor…" /></div>;
  if (error) {
    return (
      <div className="container section">
        <ErrorState message={error.status === 404 ? 'That donor profile does not exist (it may have been deleted).' : error.message} onRetry={error.status === 404 ? undefined : reload} />
        <p className="mt-lg"><Link to="/donors" className="btn btn-ghost btn-sm">← Back to donors</Link></p>
      </div>
    );
  }

  const manageable = canManage(donor, user);
  const next = nextEligibleDate(donor.lastDonation);

  const toggleAvailability = async () => {
    try {
      await setDonorAvailability(donor.id, !donor.available); // PATCH
      showToast(donor.available ? 'Marked as unavailable.' : 'Marked as available.', 'success');
      reload();
    } catch (e) { showToast(e.message, 'error'); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteDonor(donor.id); // DELETE
      showToast('Donor profile deleted.', 'success');
      navigate('/donors');
    } catch (e) {
      showToast(e.message, 'error');
      setBusy(false);
      setConfirming(false);
    }
  };

  return (
    <>
      <PageHero eyebrow={`Blood group ${donor.bloodGroup}`} title={donor.name} lead={`${donor.city} · ${donor.gender}, ${donor.age}`} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container grid grid-2">
          <article className="card">
            <h2 className="h3">Donor details</h2>
            <dl className="detail-list">
              <div><dt>Blood group</dt><dd><span className="badge">{donor.bloodGroup}</span></dd></div>
              <div><dt>Availability</dt><dd><span className={`badge ${donor.available ? 'badge-success' : ''}`}>{donor.available ? 'Available now' : 'Currently unavailable'}</span></dd></div>
              <div><dt>City</dt><dd>{donor.city}</dd></div>
              <div><dt>Donations recorded</dt><dd>{donor.donationsCount || 0}</dd></div>
              <div><dt>Last donation</dt><dd>{donor.lastDonation ? formatDate(donor.lastDonation) : 'No record yet'}</dd></div>
              {next && <div><dt>Usual next eligible date</dt><dd>{formatDate(next)} <span className="muted">(general guideline)</span></dd></div>}
              {manageable && <div><dt>Email</dt><dd>{donor.email}</dd></div>}
              {manageable && donor.address && <div><dt>Address</dt><dd>{donor.address}</dd></div>}
            </dl>
            {donor.isSample && <p className="demo-notice" role="note">Sample profile created for the demo. Contact is disabled.</p>}
          </article>

          <article className="card">
            <h2 className="h3">Actions</h2>
            <div className="stack">
              {!donor.isSample && donor.available && <a href={`tel:+91${donor.phone}`} className="btn btn-primary">Contact donor</a>}
              <Button to="/donors" variant="ghost">← Back to all donors</Button>
              {manageable ? (
                <>
                  <hr className="divider" />
                  <p className="muted mb-0">You can manage this record (demo permissions).</p>
                  <Button variant="ghost" onClick={toggleAvailability}>{donor.available ? 'Mark unavailable' : 'Mark available'}</Button>
                  <Button to={`/donors/${donor.id}/edit`} variant="ghost">Edit details</Button>
                  <Button variant="ghost" onClick={() => setConfirming(true)}>Delete profile</Button>
                </>
              ) : (
                <p className="muted mb-0">{user ? 'This profile belongs to another account.' : <><Link to="/login" state={{ from: `/donors/${donor.id}` }}>Log in</Link> to manage donor profiles.</>}</p>
              )}
            </div>
          </article>
        </div>
      </section>

      <ConfirmDialog open={confirming} title="Delete this donor profile?" message={`${donor.name}'s profile will be removed from the network. This cannot be undone.`} busy={busy} onConfirm={remove} onCancel={() => setConfirming(false)} />
    </>
  );
}
