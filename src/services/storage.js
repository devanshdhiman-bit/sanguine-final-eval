// Thin wrappers around the browser Web Storage API.
// localStorage = survives restarts. sessionStorage = cleared when the tab closes.
// JSON.stringify / JSON.parse convert between JS objects and the strings storage requires.
export const KEYS = {
  donors: 'bc_donors',
  requests: 'bc_requests',
  camps: 'bc_camps',
  banks: 'bc_banks',
  registrations: 'bc_registrations',
  messages: 'bc_messages',
  users: 'bc_users',
  currentUser: 'bc_current_user',
  prefs: 'bc_prefs',
};

function makeStore(getStorage) {
  return {
    read(key, fallback = null) {
      try {
        const raw = getStorage().getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        console.error('Storage read failed for', key, error);
        return fallback;
      }
    },
    write(key, value) {
      try {
        getStorage().setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.error('Storage write failed for', key, error);
        return false;
      }
    },
    remove(key) {
      try {
        getStorage().removeItem(key);
      } catch (error) {
        console.error('Storage remove failed for', key, error);
      }
    },
  };
}

export const local = makeStore(() => window.localStorage);
export const session = makeStore(() => window.sessionStorage);

// Wipes every Sanguine key (used by "Reset demo data").
export function clearAppData() {
  Object.values(KEYS).forEach((key) => {
    local.remove(key);
    session.remove(key);
  });
}
