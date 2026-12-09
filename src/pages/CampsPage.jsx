import { useCallback, useMemo, useState } from 'react';
import PageHero from '../components/PageHero';
import Tabs from '../components/Tabs';
import Modal from '../components/Modal';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import CampCard from '../features/camps/CampCard';
import CampRegistrationForm from '../features/camps/CampRegistrationForm';
import MyRegistrations from '../features/camps/MyRegistrations';
import { listMyRegistrations, listUpcomingCamps, registerForCamp } from '../features/camps/campService';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CampsPage() {
  useDocumentTitle('Donation camps');
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState('upcoming');
  const [selectedCamp, setSelectedCamp] = useState(null);

  const camps = useAsync(listUpcomingCamps, []);
  const regs = useAsync(() => listMyRegistrations(user?.email), [user?.email]);

  // Which camps does this user already hold a seat in?
  const registeredIds = useMemo(
    () => new Set((regs.data || []).filter((r) => r.status !== 'Cancelled').map((r) => r.campId)),
    [regs.data]
  );

  const openRegister = useCallback((camp) => setSelectedCamp(camp), []);

  const handleRegister = async (values) => {
    await registerForCamp(selectedCamp.id, values); // POST registration + PATCH seat count
    showToast(`You're registered for ${selectedCamp.title}!`, 'success');
    setSelectedCamp(null);
    camps.reload();
    regs.reload();
    setTab('mine');
  };

  const refreshAll = () => { camps.reload(); regs.reload(); };

  const upcomingTab = camps.error ? <ErrorState message={camps.error.message} onRetry={camps.reload} />
    : camps.loading && !camps.data ? <Loading label="Loading camps…" />
    : camps.data.length === 0 ? <EmptyState title="No camps scheduled">New donation camps will appear here as soon as they’re announced.</EmptyState>
    : (
      <div className="grid grid-3">
        {camps.data.map((c) => (
          <CampCard key={c.id} camp={c} alreadyRegistered={registeredIds.has(c.id)} isAuthenticated={isAuthenticated} onRegister={openRegister} />
        ))}
      </div>
    );

  const mineTab = !isAuthenticated
    ? <EmptyState title="Log in to see your registrations" action={<Button to="/login" state={{ from: '/camps' }} size="sm">Log in</Button>}>Camp registrations are tied to your account email.</EmptyState>
    : regs.error ? <ErrorState message={regs.error.message} onRetry={regs.reload} />
    : regs.loading && !regs.data ? <Loading label="Loading your registrations…" />
    : <MyRegistrations registrations={regs.data} onChanged={refreshAll} />;

  return (
    <>
      <PageHero eyebrow="Donation Camps" title="Upcoming blood donation camps" lead="Reserve a seat ahead of time. These camps are sample listings for the demo; no real event is booked." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Tabs
            label="Camp views"
            value={tab}
            onChange={setTab}
            tabs={[
              { id: 'upcoming', label: 'Upcoming camps', content: upcomingTab },
              { id: 'mine', label: 'My registrations', badge: registeredIds.size, content: mineTab },
            ]}
          />
        </div>
      </section>

      <Modal open={!!selectedCamp} onClose={() => setSelectedCamp(null)} title={selectedCamp ? `Register for ${selectedCamp.title}` : ''}>
        {selectedCamp && <CampRegistrationForm defaults={{ fullName: user?.name || '', email: user?.email || '' }} onSubmit={handleRegister} onCancel={() => setSelectedCamp(null)} />}
      </Modal>
    </>
  );
}
