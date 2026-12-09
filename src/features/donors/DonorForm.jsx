import { useMemo, useRef, useEffect, useState } from 'react';
import FormField from '../../components/FormField';
import RadioPills from '../../components/RadioPills';
import CheckboxField from '../../components/CheckboxField';
import Button from '../../components/Button';
import { useForm } from '../../hooks/useForm';
import { BLOOD_GROUPS, ELIGIBILITY } from '../../utils/constants';
import { required, minLen, numberRange, phone, email, pincode, notInFuture } from '../../utils/validation';
import { lookupPincode } from '../../services/pincodeApi';

export const emptyDonor = {
  fullName: '', age: '', gender: 'Female', bloodGroup: 'O+', weight: '', phone: '', email: '',
  address: '', pincode: '', city: '', lastDonation: '', available: true, consent: false,
};

// Validation rules live outside the component so they are created once.
const baseRules = {
  fullName: [required(), minLen(3)],
  age: [required(), numberRange(ELIGIBILITY.minAge, ELIGIBILITY.maxAge)],
  weight: [required(), numberRange(ELIGIBILITY.minWeight, ELIGIBILITY.maxWeight)],
  phone: [required(), phone],
  email: [required(), email],
  address: [required(), minLen(5)],
  pincode: [pincode],
  city: [required()],
  lastDonation: [notInFuture],
};

/** Shared by "Register as donor" and "Edit donor": same fields, different initial values. */
export default function DonorForm({ initialValues = emptyDonor, mode = 'create', onSubmit, submitLabel }) {
  const rules = useMemo(() => (mode === 'create' ? { ...baseRules, consent: [required('Please confirm to continue.')] } : baseRules), [mode]);
  const form = useForm({ initialValues, rules, onSubmit });
  const { values, errors, handleChange, handleBlur, handleSubmit, setFieldValue, submitting, submitError } = form;

  const [lookup, setLookup] = useState({ busy: false, message: '', isError: false });
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);

  const findCity = async () => {
    setLookup({ busy: true, message: '', isError: false });
    try {
      const result = await lookupPincode(values.pincode.trim());
      if (!mounted.current) return;
      setFieldValue('city', result.city);
      setLookup({ busy: false, message: `Found ${result.city}, ${result.state} (India Post data).`, isError: false });
    } catch (error) {
      if (!mounted.current) return;
      setLookup({ busy: false, message: `${error.message} You can type your city instead.`, isError: true });
    }
  };

  const bind = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <FormField label="Full name" placeholder="e.g. Aarav Sharma" autoComplete="name" {...bind('fullName')} />
        <FormField label="Age" type="number" inputMode="numeric" min="18" max="65" placeholder="18–65" {...bind('age')} />
      </div>

      <div className="form-row">
        <FormField label="Gender" as="select" {...bind('gender')}>
          <option value="Female">Female</option>
          <option value="Male">Male</option>
          <option value="Other">Other</option>
        </FormField>
        <FormField label="Weight (kg)" type="number" inputMode="numeric" min="45" max="200" placeholder="Minimum 45 kg" {...bind('weight')} />
      </div>

      <RadioPills legend="Blood group" name="bloodGroup" options={BLOOD_GROUPS} value={values.bloodGroup} onChange={handleChange} />

      <div className="form-row">
        <FormField label="Phone number" type="tel" inputMode="tel" maxLength={10} placeholder="10-digit mobile number" autoComplete="tel-national" {...bind('phone')} />
        <FormField label="Email address" type="email" placeholder="you@example.com" autoComplete="email" {...bind('email')} />
      </div>

      <FormField label="Address" placeholder="House / street / area" autoComplete="street-address" {...bind('address')} />

      <div className="form-row">
        <div>
          <FormField label="PIN code" hint="(optional)" inputMode="numeric" maxLength={6} placeholder="6-digit PIN" autoComplete="postal-code" {...bind('pincode')} />
          <Button variant="ghost" size="sm" onClick={findCity} loading={lookup.busy} disabled={!values.pincode} className="pin-lookup">
            Find city from PIN
          </Button>
          {lookup.message && <p className={`lookup-msg ${lookup.isError ? 'is-error' : ''}`} role={lookup.isError ? 'alert' : 'status'}>{lookup.message}</p>}
        </div>
        <FormField label="City" placeholder="e.g. Mohali" autoComplete="address-level2" {...bind('city')} />
      </div>

      <div className="form-row">
        <FormField label="Last donation date" hint="(optional)" type="date" {...bind('lastDonation')} />
        <div className="field">
          <span className="field-label">Availability</span>
          <CheckboxField label="I’m currently available to donate" name="available" checked={values.available} onChange={handleChange} />
        </div>
      </div>

      {mode === 'create' && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <CheckboxField
            label="I confirm the information above is accurate and I consent to being contacted for donation requests."
            name="consent" checked={values.consent} onChange={handleChange} onBlur={handleBlur} error={errors.consent}
          />
        </div>
      )}

      {submitError && <p className="form-error" role="alert">{submitError}</p>}
      <Button type="submit" block loading={submitting}>{submitLabel || 'Complete Registration'}</Button>
    </form>
  );
}
