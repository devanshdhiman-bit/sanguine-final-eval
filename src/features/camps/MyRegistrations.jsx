import { useState } from 'react';
import Dropdown from '../../components/Dropdown';
import Button from '../../components/Button';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { REGISTRATION_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { changeRegistrationStatus, deleteRegistration } from './campService';

// Table of the signed-in user's registrations with status updates (PATCH) and delete (DELETE).
export default function MyRegistrations({ registrations, onChanged }) {
  const { showToast } = useToast();
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const updateStatus = async (registration, status) => {
    try {
      await changeRegistrationStatus(registration, status);
      showToast(`Marked as ${status}.`, 'success');
      onChanged();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteRegistration(toDelete);
      showToast('Registration deleted.', 'success');
      setToDelete(null);
      onChanged();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!registrations.length) {
    return (
      <EmptyState title="No registrations yet" action={<Button to="/camps" variant="ghost" size="sm">Browse upcoming camps</Button>}>
        Register for a camp from the “Upcoming camps” tab and it will show up here.
      </EmptyState>
    );
  }

  return (
    <>
      <div className="table-wrap">
        <table className="dash-table">
          <caption className="visually-hidden">My camp registrations</caption>
          <thead>
            <tr><th scope="col">Camp</th><th scope="col">Slot</th><th scope="col">Registered</th><th scope="col">Status</th><th scope="col">Actions</th></tr>
          </thead>
          <tbody>
            {registrations.map((r) => (
              <tr key={r.id}>
                <td>{r.campTitle}</td>
                <td>{r.slot}</td>
                <td>{formatDate(r.createdAt)}</td>
                <td><span className={`badge ${r.status === 'Cancelled' ? '' : 'badge-success'}`}>{r.status}</span></td>
                <td>
                  <div className="row-actions">
                    <Dropdown
                      label="Update status"
                      align="right"
                      items={REGISTRATION_STATUSES.map((s) => ({ key: s, label: s, active: r.status === s, onSelect: () => updateStatus(r, s) }))}
                    />
                    <Button variant="ghost" size="sm" onClick={() => setToDelete(r)} aria-label={`Delete registration for ${r.campTitle}`}>Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this registration?"
        message={toDelete ? `This removes your registration for ${toDelete.campTitle}${toDelete.status !== 'Cancelled' ? ' and frees your seat' : ''}.` : ''}
        busy={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
