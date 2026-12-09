// Static content kept out of components so the JSX stays readable.
export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/donors', label: 'Find Donor' },
  { to: '/requests', label: 'Request Blood' },
  { to: '/blood-banks', label: 'Blood Banks' },
  { to: '/camps', label: 'Camps' },
  { to: '/compatibility', label: 'Compatibility' },
  { to: '/dashboard', label: 'Dashboard' },
];

export const NAV_MORE_LINKS = [
  { to: '/eligibility', label: 'Eligibility' },
  { to: '/faq', label: 'FAQ' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

// Red-cell compatibility (general educational information, not medical advice).
export const COMPAT = {
  'O-': { to: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], from: ['O-'] },
  'O+': { to: ['O+', 'A+', 'B+', 'AB+'], from: ['O-', 'O+'] },
  'A-': { to: ['A-', 'A+', 'AB-', 'AB+'], from: ['O-', 'A-'] },
  'A+': { to: ['A+', 'AB+'], from: ['O-', 'O+', 'A-', 'A+'] },
  'B-': { to: ['B-', 'B+', 'AB-', 'AB+'], from: ['O-', 'B-'] },
  'B+': { to: ['B+', 'AB+'], from: ['O-', 'O+', 'B-', 'B+'] },
  'AB-': { to: ['AB-', 'AB+'], from: ['O-', 'A-', 'B-', 'AB-'] },
  'AB+': { to: ['AB+'], from: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

export const FAQS = [
  { q: 'Does donating blood hurt?', a: 'Most donors feel only a brief pinch when the needle is inserted. The donation itself typically takes 8–10 minutes and is not painful.' },
  { q: 'How often can I donate?', a: 'Whole-blood donors can generally donate again after about 56 days (8 weeks), giving your body time to replenish red blood cells.' },
  { q: 'Is my data safe on Sanguine?', a: "This demo stores your details only in your browser's local storage — nothing is sent to a server. For the same reason it is not a place for real personal or medical information." },
  { q: 'What should I do before donating?', a: 'Sleep well, eat a balanced meal, and drink plenty of water in the hours before your appointment.' },
  { q: 'Can I request blood for someone else?', a: 'Yes — use the Request Blood page to post a request on behalf of a patient. In this demo no real donors are notified, so in a real emergency contact the hospital or a licensed blood bank directly.' },
  { q: 'What if I miss my donation interval?', a: "No problem — simply update your availability and donate whenever you're next eligible." },
];

export const GALLERY = [
  { id: 1, label: 'Corporate Donor Drive', tag: 'Camp' },
  { id: 2, label: 'Volunteer Team, Mohali', tag: 'Volunteers' },
  { id: 3, label: 'City Hospital', tag: 'Hospital' },
  { id: 4, label: 'University Blood Camp', tag: 'Camp' },
  { id: 5, label: 'First-time Donor Day', tag: 'Drive' },
  { id: 6, label: 'Care Hospital Blood Bank', tag: 'Hospital' },
  { id: 7, label: 'Community Health Drive', tag: 'Drive' },
  { id: 8, label: 'Thank-You Ceremony', tag: 'Volunteers' },
];

export const ELIGIBILITY_CARDS = [
  { title: 'Age', text: 'Donors should typically be between 18 and 65 years old. First-time donors over 60 may need medical clearance.' },
  { title: 'Weight', text: 'A minimum body weight of around 45–50 kg is generally required to safely donate a standard unit.' },
  { title: 'Health', text: 'You should be free of fever, infection, or flu-like symptoms, and generally feeling well on donation day.' },
  { title: 'Medical conditions', text: 'Certain conditions (e.g. uncontrolled hypertension, recent major surgery, certain medications) may mean a temporary or permanent deferral — the screening nurse will confirm.' },
  { title: 'Donation interval', text: 'Whole-blood donors usually wait about 56 days (8 weeks) between donations; platelet donors may donate more frequently.' },
  { title: 'Lifestyle', text: "Get a good night's sleep, eat a meal beforehand, and stay well hydrated before donating." },
];
