import { canManage } from '../permissions';
import { formatRelativeTime, nextEligibleDate, initials, plural, daysBetween } from '../formatters';

test('canManage: signed-out never; unowned records for any user; owned only by owner', () => {
  const user = { email: 'a@x.com' };
  expect(canManage({ id: 1 }, null)).toBe(false);
  expect(canManage({ id: 1 }, user)).toBe(true);
  expect(canManage({ id: 1, ownerEmail: 'a@x.com' }, user)).toBe(true);
  expect(canManage({ id: 1, ownerEmail: 'b@x.com' }, user)).toBe(false);
});

test('formatters', () => {
  const now = new Date('2026-01-10T12:00:00Z');
  expect(formatRelativeTime('2026-01-10T11:30:00Z', now)).toBe('30 min ago');
  expect(formatRelativeTime('2026-01-10T07:00:00Z', now)).toBe('5 hr ago');
  expect(formatRelativeTime('2026-01-08T12:00:00Z', now)).toBe('2 days ago');
  expect(nextEligibleDate('2026-01-01').toISOString().slice(0, 10)).toBe('2026-02-26');
  expect(nextEligibleDate(null)).toBeNull();
  expect(initials('Aarav Sharma')).toBe('AS');
  expect(plural(1, 'donor')).toBe('1 donor');
  expect(plural(2, 'donor')).toBe('2 donors');
  expect(daysBetween('2026-01-01', '2026-01-11')).toBe(10);
});
