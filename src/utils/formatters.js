import { ELIGIBILITY } from './constants';

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-IN', options);
}

export function formatRelativeTime(iso, now = new Date()) {
  const diffMin = Math.round((now - new Date(iso)) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const hours = Math.round(diffMin / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export const firstName = (name = '') => name.trim().split(' ')[0] || '';

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function daysBetween(from, to = new Date()) {
  return Math.floor((new Date(to) - new Date(from)) / 86400000);
}

// Informational only: the usual whole-blood gap. Staff decide actual eligibility.
export function nextEligibleDate(lastDonation) {
  if (!lastDonation) return null;
  const d = new Date(lastDonation);
  d.setDate(d.getDate() + ELIGIBILITY.intervalDays);
  return d;
}

export const toISODate = (d) => new Date(d).toISOString().slice(0, 10);
export const daysFromNow = (n) => toISODate(Date.now() + n * 86400000);
