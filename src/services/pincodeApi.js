import { withRetry } from './retry';

// Third-party REST API (public, no key): India Post PIN code lookup.
// Used by the donor form to suggest a city. It is only a convenience: if the service is
// down or blocked the user can still type the city by hand.
const BASE = 'https://api.postalpincode.in/pincode';

/** @returns {Promise<{city: string, district: string, state: string}>} */
export async function lookupPincode(pin, { signal } = {}) {
  if (!/^[1-9]\d{5}$/.test(pin)) throw new Error('Enter a valid 6-digit PIN code first.');

  const response = await withRetry(
    async () => {
      const res = await fetch(`${BASE}/${pin}`, { signal });
      if (!res.ok) throw Object.assign(new Error(`Lookup failed (${res.status})`), { status: res.status });
      return res.json();
    },
    { retries: 1, delayMs: 300, shouldRetry: (e) => e.name !== 'AbortError' && (!e.status || e.status >= 500) }
  );

  const entry = Array.isArray(response) ? response[0] : null;
  const office = entry?.Status === 'Success' ? entry.PostOffice?.[0] : null;
  if (!office) throw new Error('No location found for that PIN code.');
  return { city: office.District || office.Name, district: office.District, state: office.State };
}
