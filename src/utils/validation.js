// Small composable validators. Each returns '' when valid, or an error message.
// A validator receives (value, allValues) so rules like "passwords match" are easy.
const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

export const required = (message = 'This field is required.') => (v) =>
  (typeof v === 'boolean' ? v : !isBlank(v)) ? '' : message;

export const minLen = (n) => (v) =>
  isBlank(v) || String(v).trim().length >= n ? '' : `Must be at least ${n} characters.`;

export const email = (v) =>
  isBlank(v) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? '' : 'Enter a valid email address.';

// Indian mobile numbers: 10 digits starting with 6-9.
export const phone = (v) =>
  isBlank(v) || /^[6-9]\d{9}$/.test(String(v).trim()) ? '' : 'Enter a valid 10-digit mobile number.';

export const pincode = (v) =>
  isBlank(v) || /^[1-9]\d{5}$/.test(String(v).trim()) ? '' : 'PIN code must be 6 digits.';

export const numberRange = (min, max) => (v) => {
  if (isBlank(v)) return '';
  const n = Number(v);
  if (Number.isNaN(n)) return 'Enter a valid number.';
  return n < min || n > max ? `Must be between ${min} and ${max}.` : '';
};

// Password rule for sign-up: 8+ characters with at least one letter and one number.
export const strongPassword = (v) => {
  if (isBlank(v)) return '';
  const s = String(v);
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s)
    ? ''
    : 'Use at least 8 characters, including a letter and a number.';
};

export const matchesField = (otherField, label = 'values') => (v, values) =>
  v === values[otherField] ? '' : `The ${label} must match.`;

export const notInFuture = (v) => (isBlank(v) || new Date(v) <= new Date() ? '' : 'Date cannot be in the future.');

// 0-4 score used by the password strength meter.
export function passwordStrength(v = '') {
  return [v.length >= 8, /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
}

/**
 * Runs every rule for every field; returns { field: 'first error message' }.
 * rules = { fieldName: [validatorFn, ...] } - `required` goes first so its message wins.
 */
export function validateForm(values, rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, validators]) => {
    for (const check of validators) {
      const message = check(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });
  return errors;
}
