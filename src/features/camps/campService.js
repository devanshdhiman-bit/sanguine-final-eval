import { campsApi, registrationsApi } from '../../services/api';
import { toISODate } from '../../utils/formatters';

// A registration holds a seat unless it is Cancelled.
const holdsSeat = (status) => status !== 'Cancelled';

export async function listUpcomingCamps() {
  const { items } = await campsApi.list({ sort: 'date', order: 'asc' });
  const today = toISODate(new Date());
  return items.filter((camp) => camp.date >= today);
}

export async function listMyRegistrations(email) {
  if (!email) return [];
  const { items } = await registrationsApi.list({ filters: { email: email.toLowerCase() }, sort: 'createdAt', order: 'desc' });
  return items;
}

/** Create a registration and take one seat. Throws a readable Error on any rule break. */
export async function registerForCamp(campId, values) {
  const camp = await campsApi.get(campId); // fresh read so we never trust stale seat counts
  if (camp.registered >= camp.seats) throw new Error('Sorry, this camp is already full.');

  const email = values.email.trim().toLowerCase();
  const { items: existing } = await registrationsApi.list({ filters: { campId, email } });
  if (existing.some((r) => holdsSeat(r.status))) throw new Error('You are already registered for this camp.');

  const registration = await registrationsApi.create({
    campId,
    campTitle: camp.title, // kept for display; the camp itself is the source of truth
    name: values.fullName.trim(),
    phone: values.phone.trim(),
    email,
    bloodGroup: values.bloodGroup,
    slot: values.slot,
    status: 'Registered',
  });
  await campsApi.patch(campId, { registered: camp.registered + 1 });
  return registration;
}

/** Update status; keeps the camp's seat counter in sync (cancel frees a seat, un-cancel takes one). */
export async function changeRegistrationStatus(registration, status) {
  if (registration.status === status) return registration;
  const camp = await campsApi.get(registration.campId).catch(() => null);

  if (camp) {
    if (holdsSeat(registration.status) && !holdsSeat(status)) {
      await campsApi.patch(camp.id, { registered: Math.max(0, camp.registered - 1) });
    } else if (!holdsSeat(registration.status) && holdsSeat(status)) {
      if (camp.registered >= camp.seats) throw new Error('This camp is full, so the registration cannot be re-activated.');
      await campsApi.patch(camp.id, { registered: camp.registered + 1 });
    }
  }
  return registrationsApi.patch(registration.id, { status });
}

export async function deleteRegistration(registration) {
  if (holdsSeat(registration.status)) {
    const camp = await campsApi.get(registration.campId).catch(() => null);
    if (camp) await campsApi.patch(camp.id, { registered: Math.max(0, camp.registered - 1) });
  }
  return registrationsApi.remove(registration.id);
}
