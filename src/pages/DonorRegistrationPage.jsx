import { useNavigate } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Button from '../components/Button';
import DonorForm, { emptyDonor } from '../features/donors/DonorForm';
import { createDonor } from '../features/donors/donorService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { firstName } from '../utils/formatters';

export default function DonorRegistrationPage() {
  useDocumentTitle('Register as a donor');
  const { user, linkDonor } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (values) => {
    const donor = await createDonor(values, user?.email); // POST
    if (user) linkDonor(donor.id); // connect the new profile to the signed-in account
    showToast(`Thanks, ${firstName(donor.name)}! You're registered as a demo donor.`, 'success');
    navigate(user ? '/dashboard/profile' : `/donors/${donor.id}`);
  };

  return (
    <>
      <PageHero center eyebrow="Donor Registration" title="Register as a blood donor" lead="Takes about two minutes. In this demo your details stay in this browser — please don't enter real sensitive information." />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {user?.donorId ? (
            <div className="card text-center">
              <h2 className="h3">You already have a donor profile</h2>
              <p>Each account can have one profile. You can update or delete it instead.</p>
              <Button to={`/donors/${user.donorId}/edit`}>Edit my profile</Button>
            </div>
          ) : (
            <DonorForm key={user?.email || 'guest'} initialValues={{ ...emptyDonor, fullName: user?.name || '', email: user?.email || '' }} onSubmit={handleSubmit} />
          )}
        </div>
      </section>
    </>
  );
}
