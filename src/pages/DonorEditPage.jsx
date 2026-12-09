import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import DonorForm from '../features/donors/DonorForm';
import { donorToFormValues, getDonor, updateDonor } from '../features/donors/donorService';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { canManage } from '../utils/permissions';

// Protected route: /donors/:donorId/edit
export default function DonorEditPage() {
  useDocumentTitle('Edit donor');
  const { donorId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { data: donor, loading, error, reload } = useAsync(() => getDonor(donorId), [donorId]);

  if (loading && !donor) return <div className="container section"><Loading label="Loading donor…" /></div>;
  if (error) return <div className="container section"><ErrorState message={error.status === 404 ? 'That donor profile does not exist.' : error.message} onRetry={error.status === 404 ? undefined : reload} /></div>;
  if (!canManage(donor, user)) {
    return <div className="container section"><ErrorState message="This profile belongs to another account, so you cannot edit it." /></div>;
  }

  const handleSubmit = async (values) => {
    await updateDonor(donor, values); // PUT
    showToast('Donor details updated.', 'success');
    navigate(`/donors/${donor.id}`);
  };

  return (
    <>
      <PageHero center eyebrow="Edit donor" title={`Update ${donor.name}`} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <DonorForm mode="edit" initialValues={donorToFormValues(donor)} onSubmit={handleSubmit} submitLabel="Save changes" />
          <p className="text-center mt-lg"><Link to={`/donors/${donor.id}`}>Cancel and go back</Link></p>
        </div>
      </section>
    </>
  );
}
