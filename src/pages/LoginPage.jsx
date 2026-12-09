import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import FormField from '../components/FormField';
import CheckboxField from '../components/CheckboxField';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { required, email } from '../utils/validation';
import { firstName } from '../utils/formatters';

const loginRules = { email: [required(), email], password: [required()] };
const forgotRules = { femail: [required(), email] };

function ForgotForm({ onBack }) {
  const { showToast } = useToast();
  const form = useForm({
    initialValues: { femail: '' },
    rules: forgotRules,
    onSubmit: async (values) => {
      // Simulated only: there is no server that could send an email.
      showToast(`Demo only: no email was sent to ${values.femail}.`, 'info');
      onBack();
    },
  });
  return (
    <form className="form-card mt-lg" onSubmit={form.handleSubmit} noValidate>
      <h2 className="h3">Reset your password</h2>
      <p className="muted">This demo has no email service, so nothing is actually sent.</p>
      <FormField label="Email" name="femail" type="email" value={form.values.femail} onChange={form.handleChange} onBlur={form.handleBlur} error={form.errors.femail} />
      <Button type="submit" block>Simulate reset link</Button>
      <p className="text-center muted" style={{ marginTop: '1rem' }}><button type="button" className="link-btn" onClick={onBack}>Back to log in</button></p>
    </form>
  );
}

export default function LoginPage() {
  useDocumentTitle('Log in');
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  // Remember whether they arrived already signed in; a login/signup we just did must not trigger this redirect.
  const arrivedSignedIn = useRef(isAuthenticated);
  const location = useLocation();
  const [forgot, setForgot] = useState(false);
  const redirectTo = location.state?.from || '/dashboard'; // where ProtectedRoute sent them from

  const form = useForm({
    initialValues: { email: '', password: '', remember: true },
    rules: loginRules,
    onSubmit: async (values) => {
      const signedIn = login(values);
      showToast(`Welcome back, ${firstName(signedIn.name)}!`, 'success');
      navigate(redirectTo, { replace: true });
    },
  });

  if (arrivedSignedIn.current) return <Navigate to={redirectTo} replace />;
  const bind = (name) => ({ name, value: form.values[name], onChange: form.handleChange, onBlur: form.handleBlur, error: form.errors[name] });

  return (
    <div className="auth-shell">
      <div className="container" style={{ maxWidth: 460 }}>
        {forgot ? <ForgotForm onBack={() => setForgot(false)} /> : (
          <form className="form-card" onSubmit={form.handleSubmit} noValidate>
            <div className="text-center" style={{ marginBottom: '1.5rem' }}>
              <span className="eyebrow">Welcome back</span>
              <h1 style={{ fontSize: '1.8rem' }}>Log in to Sanguine</h1>
            </div>
            {location.state?.from && <p className="demo-notice" role="note">Please log in to open that page.</p>}
            <FormField label="Email" type="email" placeholder="demo@sanguine.app" autoComplete="email" {...bind('email')} />
            <FormField label="Password" type="password" placeholder="demo1234" autoComplete="current-password" {...bind('password')} />
            <div className="login-extras">
              <CheckboxField label="Keep me signed in" name="remember" checked={form.values.remember} onChange={form.handleChange} />
              <button type="button" className="link-btn" onClick={() => setForgot(true)}>Forgot password?</button>
            </div>
            {form.submitError && <p className="form-error" role="alert">{form.submitError}</p>}
            <Button type="submit" block loading={form.submitting}>Log In</Button>
            <div className="demo-creds">
              <strong>Demo account</strong>
              <span>demo@sanguine.app / demo1234</span>
              <button type="button" className="link-btn" onClick={() => form.setValues({ ...form.values, email: 'demo@sanguine.app', password: 'demo1234' })}>Fill in for me</button>
            </div>
            <p className="muted text-center" style={{ marginTop: '1rem' }}>New here? <Link to="/signup" className="text-link">Create an account</Link></p>
          </form>
        )}
        <p className="muted text-center" style={{ marginTop: '1rem' }}>Demo login only — passwords are stored unprotected in this browser. Never reuse a real password.</p>
      </div>
    </div>
  );
}
