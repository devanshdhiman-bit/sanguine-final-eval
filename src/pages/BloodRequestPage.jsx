import { useCallback, useState } from 'react';
import PageHero from '../components/PageHero';
import SearchBar from '../components/SearchBar';
import Dropdown from '../components/Dropdown';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import DemoNotice from '../components/DemoNotice';
import RequestForm from '../features/requests/RequestForm';
import RequestCard from '../features/requests/RequestCard';
import { REQUEST_SORTS, createRequest, deleteRequest, listRequests, requestToFormValues, setRequestStatus, updateRequest } from '../features/requests/requestService';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BLOOD_GROUPS } from '../utils/constants';
import { canManage } from '../utils/permissions';

export default function BloodRequestPage() {
  useDocumentTitle('Request blood');
  const { user } = useAuth();
  const { showToast } = useToast();

  // filters
  const [group, setGroup] = useState('');
  const [city, setCity] = useState('');
  const [status, setStatus] = useState('Open');
  const [sortKey, setSortKey] = useState('newest');
  // dialogs
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  // Changing a component's `key` remounts it - an easy way to clear the create form after submit.
  const [formKey, setFormKey] = useState(0);

  const { data, loading, error, reload } = useAsync(
    () => listRequests({ group, city, status: status === 'All' ? '' : status, sortKey }),
    [group, city, status, sortKey]
  );
  const requests = data?.items || [];

  const handleCreate = async (values) => {
    await createRequest(values, user?.email); // POST
    showToast('Request saved in this browser demo. No real donors are notified.', 'success');
    setFormKey((k) => k + 1);
    reload();
  };

  const handleUpdate = async (values) => {
    await updateRequest(editing, values); // PUT
    showToast('Request updated.', 'success');
    setEditing(null);
    reload();
  };

  // useCallback gives the memoised RequestCard stable function props, so cards don't re-render needlessly.
  const toggleStatus = useCallback(async (request) => {
    try {
      await setRequestStatus(request.id, request.status === 'Fulfilled' ? 'Open' : 'Fulfilled'); // PATCH
      showToast(request.status === 'Fulfilled' ? 'Request reopened.' : 'Request marked as fulfilled.', 'success');
      reload();
    } catch (e) { showToast(e.message, 'error'); }
  }, [reload, showToast]);
  const startEdit = useCallback((request) => setEditing(request), []);
  const startDelete = useCallback((request) => setDeleting(request), []);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteRequest(deleting.id); // DELETE
      showToast('Request deleted.', 'success');
      setDeleting(null);
      reload();
    } catch (e) { showToast(e.message, 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHero eyebrow="Blood Request" title="Post a blood request" lead="Record a request and browse the feed. In this demo nobody is notified — in a real emergency call the hospital, a licensed blood bank or 112." />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <DemoNotice>Please do not enter real patient names or phone numbers.</DemoNotice>
          <RequestForm key={formKey} onSubmit={handleCreate} />
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header"><span className="eyebrow">Request feed</span><h2>Blood requests</h2></div>

          <div className="filter-bar card" role="search" aria-label="Request filters">
            <div className="field">
              <label htmlFor="reqGroup">Blood group</label>
              <select id="reqGroup" value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">All groups</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <SearchBar label="Filter by city" placeholder="e.g. Mohali" onSearch={setCity} />
            <div className="field">
              <label htmlFor="reqStatus">Status</label>
              <select id="reqStatus" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>Open</option><option>Fulfilled</option><option>All</option>
              </select>
            </div>
          </div>

          <div className="results-bar">
            <p className="muted mb-0" aria-live="polite">{loading && !data ? 'Loading…' : `${requests.length} request${requests.length === 1 ? '' : 's'}`}</p>
            <Dropdown label={`Sort: ${REQUEST_SORTS[sortKey].label}`} align="right"
              items={Object.entries(REQUEST_SORTS).map(([key, s]) => ({ key, label: s.label, active: key === sortKey, onSelect: () => setSortKey(key) }))} />
          </div>

          {error ? <ErrorState message={error.message} onRetry={reload} />
            : loading && !data ? <Loading label="Loading requests…" />
            : requests.length === 0 ? <EmptyState title="No requests match">Change the filters, or post the first request above.</EmptyState>
            : (
              <div className="grid grid-3">
                {requests.map((r) => (
                  <RequestCard key={r.id} request={r} manageable={canManage(r, user)} onToggleStatus={toggleStatus} onEdit={startEdit} onDelete={startDelete} />
                ))}
              </div>
            )}
        </div>
      </section>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit blood request">
        {editing && <RequestForm bare initialValues={requestToFormValues(editing)} onSubmit={handleUpdate} submitLabel="Save changes" />}
      </Modal>

      <ConfirmDialog open={!!deleting} title="Delete this request?" message={deleting ? `The request for ${deleting.patient} will be removed.` : ''} busy={busy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
