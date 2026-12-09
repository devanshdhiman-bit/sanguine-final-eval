import { local, session, KEYS } from '../../services/storage';
import { DEMO_USER } from '../../data/seed';

// DEMO AUTHENTICATION - NOT SECURE.
// Accounts and plain-text passwords sit in this browser's localStorage, so anyone using
// the browser can read them. A real app needs a server, hashed passwords and tokens.
// Accounts are always local (even in REST mode) to keep the demo simple.
const norm = (email) => email.trim().toLowerCase();

function readUsers() {
  const users = local.read(KEYS.users);
  if (users) return users;
  local.write(KEYS.users, [DEMO_USER]);
  return [DEMO_USER];
}

// The session never contains the password.
const toSession = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, donorId: u.donorId || null });

/** "Keep me signed in" -> localStorage; otherwise sessionStorage (cleared on tab close). */
export function saveSession(user, remember = true) {
  clearSession();
  (remember ? local : session).write(KEYS.currentUser, toSession(user));
}
export const getSession = () => session.read(KEYS.currentUser) || local.read(KEYS.currentUser);
export function clearSession() {
  local.remove(KEYS.currentUser);
  session.remove(KEYS.currentUser);
}

export function login({ email, password, remember }) {
  const user = readUsers().find((u) => norm(u.email) === norm(email) && u.password === password);
  if (!user) throw new Error('No account matches those details. Try the demo account or sign up.');
  saveSession(user, remember);
  return toSession(user);
}

export function signup({ name, email, password }) {
  const users = readUsers();
  if (users.some((u) => norm(u.email) === norm(email))) throw new Error('An account with that email already exists.');
  const user = { id: `user_${Date.now().toString(36)}`, name: name.trim(), email: norm(email), password, role: 'donor' };
  local.write(KEYS.users, [...users, user]);
  saveSession(user, true);
  return toSession(user);
}

/** Remember which donor profile belongs to this account. */
export function linkDonorToUser(email, donorId) {
  const users = readUsers().map((u) => (norm(u.email) === norm(email) ? { ...u, donorId } : u));
  local.write(KEYS.users, users);
  const current = getSession();
  if (current && norm(current.email) === norm(email)) {
    const remember = !!local.read(KEYS.currentUser);
    (remember ? local : session).write(KEYS.currentUser, { ...current, donorId });
  }
  return { ...current, donorId };
}

export function findUserDonorId(email) {
  return readUsers().find((u) => norm(u.email) === norm(email))?.donorId || null;
}
