import FormField from '../../components/FormField';
import RadioPills from '../../components/RadioPills';
import Button from '../../components/Button';
import { useForm } from '../../hooks/useForm';
import { BLOOD_GROUPS, URGENCY_LEVELS } from '../../utils/constants';
import { required, minLen, numberRange, phone } from '../../utils/validation';

export const emptyRequest = { patient: '', hospital: '', bloodGroup: 'O+', units: '', contact: '', city: '', urgency: 'Moderate' };

const rules = {
  patient: [required(), minLen(2)],
  hospital: [required()],
  units: [required(), numberRange(1, 20)],
  contact: [required(), phone],
  city: [required()],
};

export default function RequestForm({ initialValues = emptyRequest, onSubmit, submitLabel = 'Post Blood Request', bare = false }) {
  const { values, errors, handleChange, handleBlur, handleSubmit, submitting, submitError } = useForm({ initialValues, rules, onSubmit });
  const bind = (name) => ({ name, value: values[name], onChange: handleChange, onBlur: handleBlur, error: errors[name] });

  return (
    <form className={bare ? '' : 'form-card'} onSubmit={handleSubmit} noValidate>
      <div className="form-row">
        <FormField label="Patient name" placeholder="Patient's name" {...bind('patient')} />
        <FormField label="Hospital" placeholder="Hospital name" {...bind('hospital')} />
      </div>
      <RadioPills legend="Blood group needed" name="bloodGroup" options={BLOOD_GROUPS} value={values.bloodGroup} onChange={handleChange} />
      <div className="form-row">
        <FormField label="Units required" type="number" inputMode="numeric" min="1" max="20" placeholder="e.g. 2" {...bind('units')} />
        <FormField label="Contact number" type="tel" inputMode="tel" maxLength={10} placeholder="10-digit mobile number" {...bind('contact')} />
      </div>
      <div className="form-row">
        <FormField label="City" placeholder="e.g. Chandigarh" {...bind('city')} />
        <RadioPills legend="Urgency" name="urgency" variant="urgency" options={URGENCY_LEVELS} value={values.urgency} onChange={handleChange} />
      </div>
      {submitError && <p className="form-error" role="alert">{submitError}</p>}
      <Button type="submit" block loading={submitting}>{submitLabel}</Button>
    </form>
  );
}
