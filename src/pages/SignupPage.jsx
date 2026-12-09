import { useRef } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { required, minLen, email, strongPassword, matchesField, passwordStrength } from '../utils/validation';

const rules = {
  name: [required(), minLen(3)],
  email: [required(), email],
  password: [required(), strongPassword],
  confirmPassword: [required(), matchesField('password', 'passwords')],
};

export default function SignupPage() {
  useDocumentTitle('Create account');
  const { signup, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  // Remember whether they arrived already signed in; a login/signup we just did must not trigger this redirect.
  const arrivedSignedIn = useRef(isAuthenticated);

  const form = useForm({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    rules,
    onSubmit: async (values) => {
      signup(values);
      showToast('Account created! Let’s finish your donor profile.', 'success');
      navigate('/register-donor', { replace: true });
    },
  });

  if (arrivedSignedIn.current) return <Navigate to="/dashboard" replace />;
  const bind = (name) => ({ name, value: form.values[name], onChange: form.handleChange, onBlur: form.handleBlur, error: form.errors[name] });
  const strength = passwordStrength(form.values.password);

  return (
    <div className="auth-shell">
      <div className="container" style={{ maxWidth: 460 }}>
        <form className="form-card" onSubmit={form.handleSubmit} noValidate>
          <div className="text-center" style={{ marginBottom: '1.5rem' }}>
            <span className="eyebrow">Join the network</span>
            <h1 style={{ fontSize: '1.8rem' }}>Create your account</h1>
          </div>
          <FormField label="Full name" placeholder="e.g. Isha Verma" autoComplete="name" {...bind('name')} />
          <FormField label="Email" type="email" placeholder="you@example.com" autoComplete="email" {...bind('email')} />
          <div>
            <FormField label="Password" type="password" placeholder="At least 8 characters" autoComplete="new-password" {...bind('password')} />
            <div className="strength-meter" aria-hidden="true" style={{ marginTop: '-1rem', marginBottom: '1.2rem' }}>
              {[0, 1, 2, 3].map((i) => <span key={i} className={i < strength ? 'on' : ''} />)}
            </div>
          </div>
          <FormField label="Confirm password" type="password" placeholder="Re-enter password" autoComplete="new-password" {...bind('confirmPassword')} />
          {form.submitError && <p className="form-error" role="alert">{form.submitError}</p>}
          <Button type="submit" block loading={form.submitting}>Create Account</Button>
          <p className="muted text-center" style={{ marginTop: '1rem' }}>Already registered? <Link to="/login" className="text-link">Log in</Link></p>
        </form>
        <p className="muted text-center" style={{ marginTop: '1rem' }}>Demo account: stored only in this browser, without real security.</p>
      </div>
    </div>
  );
}
