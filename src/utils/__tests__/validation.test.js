import { required, minLen, email, phone, pincode, numberRange, strongPassword, matchesField, notInFuture, passwordStrength, validateForm } from '../validation';

describe('validators', () => {
  test('required rejects blanks and accepts text / true', () => {
    expect(required()('')).toMatch(/required/i);
    expect(required()('   ')).not.toBe('');
    expect(required()('x')).toBe('');
    expect(required('Tick it')(false)).toBe('Tick it');
    expect(required()(true)).toBe('');
  });
  test('email', () => {
    expect(email('a@b.co')).toBe('');
    expect(email('not-an-email')).toMatch(/valid email/i);
    expect(email('')).toBe(''); // emptiness is the job of `required`
  });
  test('phone accepts 10-digit Indian mobiles only', () => {
    expect(phone('9876543210')).toBe('');
    expect(phone('1234567890')).not.toBe('');
    expect(phone('98765')).not.toBe('');
    expect(phone('98765abcde')).not.toBe('');
  });
  test('pincode', () => {
    expect(pincode('160055')).toBe('');
    expect(pincode('012345')).not.toBe('');
    expect(pincode('1600')).not.toBe('');
  });
  test('numberRange', () => {
    const age = numberRange(18, 65);
    expect(age('17')).toMatch(/between 18 and 65/);
    expect(age('18')).toBe('');
    expect(age('65')).toBe('');
    expect(age('66')).not.toBe('');
    expect(age('abc')).toMatch(/valid number/);
  });
  test('minLen', () => {
    expect(minLen(3)('ab')).not.toBe('');
    expect(minLen(3)('abc')).toBe('');
  });
  test('strongPassword needs 8 chars, a letter and a number', () => {
    expect(strongPassword('short1')).not.toBe('');
    expect(strongPassword('onlyletters')).not.toBe('');
    expect(strongPassword('12345678')).not.toBe('');
    expect(strongPassword('demo1234')).toBe('');
  });
  test('matchesField compares against another field', () => {
    expect(matchesField('password')('abc', { password: 'abc' })).toBe('');
    expect(matchesField('password', 'passwords')('abd', { password: 'abc' })).toMatch(/passwords must match/);
  });
  test('notInFuture', () => {
    expect(notInFuture('2000-01-01')).toBe('');
    expect(notInFuture('2999-01-01')).not.toBe('');
  });
  test('passwordStrength scores 0-4', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('Abcdefg1!')).toBe(4);
  });
});

describe('validateForm', () => {
  const rules = { name: [required(), minLen(3)], email: [required(), email] };
  test('returns only the first error per field', () => {
    expect(validateForm({ name: '', email: 'bad' }, rules)).toEqual({ name: 'This field is required.', email: 'Enter a valid email address.' });
  });
  test('returns {} for valid data', () => {
    expect(validateForm({ name: 'Asha', email: 'a@b.co' }, rules)).toEqual({});
  });
});
