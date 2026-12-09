import { requestsApi } from '../../services/api';
import { URGENCY_RANK } from '../../utils/constants';

export const REQUEST_SORTS = {
  newest: { label: 'Newest first', sort: 'createdAt', order: 'desc' },
  urgent: { label: 'Most urgent', sort: 'urgencyRank', order: 'desc' },
  units: { label: 'Most units needed', sort: 'units', order: 'desc' },
};

export function buildRequestQuery({ group = '', city = '', status = 'Open', sortKey = 'newest' } = {}) {
  const { sort, order } = REQUEST_SORTS[sortKey] || REQUEST_SORTS.newest;
  return { filters: { bloodGroup: group, status }, like: { city }, sort, order };
}

export const listRequests = (filters) => requestsApi.list(buildRequestQuery(filters));

export function buildRequestRecord(values, extras = {}) {
  return {
    patient: values.patient.trim(),
    bloodGroup: values.bloodGroup,
    hospital: values.hospital.trim(),
    units: Number(values.units),
    contact: values.contact.trim(),
    city: values.city.trim(),
    urgency: values.urgency,
    urgencyRank: URGENCY_RANK[values.urgency],
    ...extras,
  };
}

export function requestToFormValues(request) {
  return {
    patient: request.patient,
    hospital: request.hospital,
    bloodGroup: request.bloodGroup,
    units: String(request.units),
    contact: request.contact,
    city: request.city,
    urgency: request.urgency,
  };
}

export const createRequest = (values, ownerEmail) =>
  requestsApi.create(buildRequestRecord(values, { status: 'Open', ...(ownerEmail ? { ownerEmail } : {}) }));

export const updateRequest = (existing, values) =>
  requestsApi.update(existing.id, { ...existing, ...buildRequestRecord(values) });

export const setRequestStatus = (id, status) => requestsApi.patch(id, { status });
export const deleteRequest = (id) => requestsApi.remove(id);
