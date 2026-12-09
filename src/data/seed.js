// Sample data for the demo. No imports on purpose: Node (mock-api/reset-db.mjs) and the
// browser both load this file. Everything is flagged isSample so the UI can say so,
// and dates are relative to "now" so camps are always upcoming.
const DAY = 86400000;
const HOUR = 3600000;
const iso = (ms) => new Date(ms).toISOString();
const day = (ms) => iso(ms).slice(0, 10);

const GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const CITIES = ['Chandigarh', 'Mohali', 'Delhi', 'Mumbai', 'Pune', 'Bengaluru'];
const NAMES = [
  'Aarav Sharma', 'Isha Verma', 'Rohan Mehta', 'Priya Nair', 'Karan Singh', 'Ananya Gupta',
  'Vikram Rao', 'Sneha Kapoor', 'Aditya Joshi', 'Meera Iyer', 'Farhan Khan', 'Neha Reddy',
];

export const DEMO_USER = {
  id: 'user_demo',
  name: 'Demo Donor',
  email: 'demo@sanguine.app',
  password: 'demo1234', // demo only - see README "Known limitations"
  role: 'donor',
};

export function createSeed(now = Date.now()) {
  const donors = NAMES.map((name, i) => ({
    id: `seed_donor_${i}`,
    name,
    age: 20 + (i % 15),
    gender: i % 2 === 0 ? 'Male' : 'Female',
    bloodGroup: GROUPS[i % GROUPS.length],
    weight: 55 + (i % 20),
    // Placeholder number - sample records are never dialled by the UI.
    phone: `90000000${String(i).padStart(2, '0')}`,
    email: `${name.split(' ')[0].toLowerCase()}@example.com`,
    address: 'Sample address',
    pincode: '',
    city: CITIES[i % CITIES.length],
    lastDonation: day(now - (i % 3 === 0 ? 150 : 40 + i * 9) * DAY),
    available: i % 4 !== 0,
    donationsCount: (i * 3) % 12,
    isSample: true,
    createdAt: iso(now - (i + 1) * 5 * HOUR),
  }));

  const banks = [
    { id: 'bank_1', name: 'Sample City Blood Bank', address: 'Sector 34, Chandigarh', phone: '0172-0000001', hours: '24/7 Emergency', groups: ['O+', 'O-', 'A+', 'B+', 'AB+'] },
    { id: 'bank_2', name: 'Sample Community Blood Centre', address: 'Phase 7, Mohali', phone: '0172-0000002', hours: '8:00 AM – 8:00 PM', groups: ['O+', 'A-', 'B-', 'AB-'] },
    { id: 'bank_3', name: 'Sample Care Hospital Blood Bank', address: 'Sector 62, Mohali', phone: '0172-0000003', hours: '24/7 Emergency', groups: ['O-', 'A+', 'B+', 'AB+', 'AB-'] },
    { id: 'bank_4', name: 'Sample Civil Hospital Blood Bank', address: 'Sector 16, Chandigarh', phone: '0172-0000004', hours: '9:00 AM – 6:00 PM', groups: ['O+', 'A+', 'B+'] },
  ].map((b) => ({ ...b, isSample: true, createdAt: iso(now - 30 * DAY) }));

  const camps = [
    { id: 'camp_1', title: 'Corporate Donor Drive', date: day(now + 7 * DAY), venue: 'Tech Park, Mohali', organizer: 'Sanguine x TechPark', seats: 60, registered: 41 },
    { id: 'camp_2', title: 'University Blood Camp', date: day(now + 21 * DAY), venue: 'University Ground, Chandigarh', organizer: 'Rotary Club', seats: 120, registered: 88 },
    { id: 'camp_3', title: 'Community Health Drive', date: day(now + 35 * DAY), venue: 'Sector 21 Community Hall', organizer: 'Sample City Blood Bank', seats: 80, registered: 30 },
    { id: 'camp_4', title: 'Neighbourhood Mini Camp', date: day(now + 12 * DAY), venue: 'Phase 3 Park, Mohali', organizer: 'Resident Welfare Association', seats: 2, registered: 2 },
  ].map((c) => ({ ...c, isSample: true, createdAt: iso(now - 10 * DAY) }));

  const requests = [
    { id: 'req_1', patient: 'Ramesh Kumar', bloodGroup: 'B+', hospital: 'Sample City Hospital', units: 2, contact: '9000000101', city: 'Chandigarh', urgency: 'Critical', status: 'Open', createdAt: iso(now - 3 * HOUR) },
    { id: 'req_2', patient: 'Simran Kaur', bloodGroup: 'O-', hospital: 'Sample Care Hospital', units: 1, contact: '9000000102', city: 'Mohali', urgency: 'Moderate', status: 'Open', createdAt: iso(now - 9 * HOUR) },
    { id: 'req_3', patient: 'Harpreet Singh', bloodGroup: 'A+', hospital: 'Sample Civil Hospital', units: 3, contact: '9000000103', city: 'Chandigarh', urgency: 'Low', status: 'Fulfilled', createdAt: iso(now - 2 * DAY) },
  ].map((r) => ({ ...r, urgencyRank: { Low: 1, Moderate: 2, Critical: 3 }[r.urgency], isSample: true }));

  return { donors, banks, camps, requests, registrations: [], messages: [] };
}
