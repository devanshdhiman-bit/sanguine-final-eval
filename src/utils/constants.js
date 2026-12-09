// Shared constants - one place to change them.
export const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export const URGENCY_LEVELS = ['Low', 'Moderate', 'Critical'];
// Stored on each request so any backend (even JSON Server) can sort by urgency.
export const URGENCY_RANK = { Low: 1, Moderate: 2, Critical: 3 };

export const REQUEST_STATUSES = ['Open', 'Fulfilled'];
export const REGISTRATION_STATUSES = ['Registered', 'Confirmed', 'Attended', 'Cancelled'];
export const CAMP_SLOTS = ['Morning (9 AM – 12 PM)', 'Afternoon (12 – 3 PM)', 'Evening (3 – 5 PM)'];

// General, educational limits used by the forms and the eligibility checker.
export const ELIGIBILITY = { minAge: 18, maxAge: 65, minWeight: 45, maxWeight: 200, intervalDays: 56 };

export const DISCLAIMER =
  'Demo project: all records live in your browser, nobody is notified, and nothing here is verified. Never use it in a real medical emergency — call 112 or your hospital.';
