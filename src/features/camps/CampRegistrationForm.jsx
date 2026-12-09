import FormField from '../../components/FormField';
import CheckboxField from '../../components/CheckboxField';
import Button from '../../components/Button';
import { useForm } from '../../hooks/useForm';
import { BLOOD_GROUPS, CAMP_SLOTS } from '../../utils/constants';
import { required, minLen, phone, email } from '../../utils/validation';

const rules = {
  fullName: [required(), minLen(3)],
  phone: [required(), phone],
  email: [required(), email],
  confirm: [required('Please confirm you have read the eligibility guidance.')],
};

export default function CampRegistrationForm({ defaults, onSubmit, onCancel }) {
  const initialValues = { fullName: '', phone: '', email: '', bloodGroup: 'O+', slot: CAMP_SLOTS[0], confirm: false, ...defaults };
  const { values, errors, handleChange, handleBlur, handleSubmit, submitting, submitError } = useForm({ initialValues, rules, onSubmit });
  const bind = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormField label="Full name" autoComplete="name" {...bind('fullName')} />
      <div className="form-row">
        <FormField label="Phone number" type="tel" inputMode="tel" maxLength={10} placeholder="10-digit mobile" {...bind('phone')} />
        <FormField label="Email" type="email" {...bind('email')} />
      </div>
      <div className="form-row">
        <FormField label="Blood group" as="select" {...bind('bloodGroup')}>
          {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          <option value="Unknown">Not sure</option>
        </FormField>
        <FormField label="Preferred time slot" as="select" {...bind('slot')}>
          {CAMP_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </FormField>
      </div>
      <CheckboxField label="I have read the general eligibility guidance and understand staff make the final decision." name="confirm" checked={values.confirm} onChange={handleChange} onBlur={handleBlur} error={errors.confirm} />
      {submitError && <p className="form-error" role="alert">{submitError}</p>}
      <div className="modal-actions">
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={submitting}>Confirm registration</Button>
      </div>
    </form>
  );
}
