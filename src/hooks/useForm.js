import { useCallback, useState } from 'react';
import { validateForm } from '../utils/validation';

/**
 * Controlled-form helper.
 *  values   -> what is in each input (strings / booleans)
 *  errors   -> validation messages, shown once a field is "touched" or after a submit attempt
 *  onSubmit -> only called when every rule passes; may be async
 */
export function useForm({ initialValues, rules, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validateField = useCallback(
    (name, nextValues) => {
      const fieldErrors = validateForm(nextValues, { [name]: rules[name] || [] });
      setErrors((prev) => ({ ...prev, [name]: fieldErrors[name] || '' }));
    },
    [rules]
  );

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(next);
    if (touched[name]) validateField(name, next); // live feedback after the first blur
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((t) => ({ ...t, [name]: true }));
    validateField(name, values);
  };

  // For custom inputs (e.g. BloodGroupPicker) that are not plain DOM events.
  const setFieldValue = (name, value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) validateField(name, next);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    const allErrors = validateForm(values, rules);
    setErrors(allErrors);
    setTouched(Object.fromEntries(Object.keys(rules).map((k) => [k, true])));
    const firstInvalid = Object.keys(allErrors)[0];
    if (firstInvalid) {
      // Move focus to the first problem so keyboard/screen-reader users land on it.
      document.getElementById(event.target.elements?.[firstInvalid]?.id || firstInvalid)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setSubmitError(error.message || 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = useCallback(
    (next = initialValues) => {
      setValues(next);
      setErrors({});
      setTouched({});
      setSubmitError('');
    },
    [initialValues]
  );

  const visibleErrors = Object.fromEntries(Object.entries(errors).filter(([k, v]) => v && touched[k]));

  return { values, errors: visibleErrors, handleChange, handleBlur, handleSubmit, setFieldValue, reset, submitting, submitError, setValues };
}
