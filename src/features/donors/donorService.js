import { donorsApi } from '../../services/api';

export const DONOR_SORTS = {
  name: { label: 'Name (A–Z)', sort: 'name', order: 'asc' },
  donations: { label: 'Most donations', sort: 'donationsCount', order: 'desc' },
  newest: { label: 'Recently registered', sort: 'createdAt', order: 'desc' },
};

export const PAGE_SIZE = 6;

/** Turns the UI's filter state into a query the adapters understand. */
export function buildDonorQuery({ group = '', city = '', name = '', availableOnly = false, sortKey = 'newest', page = 1, limit = PAGE_SIZE } = {}) {
  const { sort, order } = DONOR_SORTS[sortKey] || DONOR_SORTS.newest;
  return {
    filters: { bloodGroup: group, available: availableOnly ? true : '' },
    like: { city, name },
    sort,
    order,
    page,
    limit,
  };
}

export const listDonors = (filters) => donorsApi.list(buildDonorQuery(filters));
export const getDonor = (id) => donorsApi.get(id);

/** Form strings -> a clean donor record (numbers as numbers, trimmed text). */
export function buildDonorRecord(values, extras = {}) {
  return {
    name: values.fullName.trim(),
    age: Number(values.age),
    gender: values.gender,
    bloodGroup: values.bloodGroup,
    weight: Number(values.weight),
    phone: values.phone.trim(),
    email: values.email.trim().toLowerCase(),
    address: values.address.trim(),
    pincode: (values.pincode || '').trim(),
    city: values.city.trim(),
    lastDonation: values.lastDonation || null,
    available: Boolean(values.available),
    ...extras,
  };
}

/** Existing record -> form values (for the edit form). */
export function donorToFormValues(donor) {
  return {
    fullName: donor.name,
    age: String(donor.age),
    gender: donor.gender,
    bloodGroup: donor.bloodGroup,
    weight: String(donor.weight),
    phone: donor.phone,
    email: donor.email,
    address: donor.address || '',
    pincode: donor.pincode || '',
    city: donor.city,
    lastDonation: donor.lastDonation || '',
    available: Boolean(donor.available),
    consent: true,
  };
}

export const createDonor = (values, ownerEmail) =>
  donorsApi.create(buildDonorRecord(values, { donationsCount: 0, ...(ownerEmail ? { ownerEmail } : {}) }));

// PUT: replace the record, keeping fields the form does not edit.
export const updateDonor = (existing, values) =>
  donorsApi.update(existing.id, {
    ...existing,
    ...buildDonorRecord(values),
  });

// PATCH: change a single field.
export const setDonorAvailability = (id, available) => donorsApi.patch(id, { available });
export const deleteDonor = (id) => donorsApi.remove(id);
