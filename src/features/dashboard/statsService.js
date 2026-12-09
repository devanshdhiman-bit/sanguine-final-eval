import { donorsApi, requestsApi, campsApi, banksApi, registrationsApi } from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import { toISODate } from '../../utils/formatters';

/** Pure function: raw collections in, dashboard numbers out. Easy to unit test. */
export function computeStats({ donors = [], requests = [], camps = [], banks = [], registrations = [] }) {
  const today = toISODate(new Date());
  const openRequests = requests.filter((r) => r.status !== 'Fulfilled');
  const upcoming = camps.filter((c) => c.date >= today);

  const groupCounts = BLOOD_GROUPS.map((group) => ({
    group,
    count: donors.filter((d) => d.bloodGroup === group).length,
  }));

  // One feed built from three kinds of events, newest first.
  const activity = [
    ...donors.map((d) => ({ id: d.id, type: 'donor', at: d.createdAt, text: `${d.name} registered as a ${d.bloodGroup} donor`, sample: d.isSample })),
    ...requests.map((r) => ({ id: r.id, type: 'request', at: r.createdAt, text: `${r.bloodGroup} request posted for ${r.patient} (${r.city})`, sample: r.isSample })),
    ...registrations.map((g) => ({ id: g.id, type: 'camp', at: g.createdAt, text: `${g.name} registered for ${g.campTitle}`, sample: false })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  return {
    totalDonors: donors.length,
    availableDonors: donors.filter((d) => d.available).length,
    totalRequests: requests.length,
    openRequests: openRequests.length,
    criticalOpen: openRequests.filter((r) => r.urgency === 'Critical').length,
    fulfilledRequests: requests.length - openRequests.length,
    totalBanks: banks.length,
    upcomingCamps: upcoming.length,
    seatsFilled: upcoming.reduce((sum, c) => sum + c.registered, 0),
    seatsTotal: upcoming.reduce((sum, c) => sum + c.seats, 0),
    groupCounts,
    recentRequests: [...requests].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    upcomingCampList: [...upcoming].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3),
    activity,
  };
}

export async function fetchStats() {
  // Promise.all runs the five requests in parallel.
  const [donors, requests, camps, banks, registrations] = await Promise.all([
    donorsApi.list(),
    requestsApi.list(),
    campsApi.list(),
    banksApi.list(),
    registrationsApi.list(),
  ]);
  return computeStats({
    donors: donors.items,
    requests: requests.items,
    camps: camps.items,
    banks: banks.items,
    registrations: registrations.items,
  });
}
