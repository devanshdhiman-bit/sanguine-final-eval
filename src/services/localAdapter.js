import appConfig from '../appConfig';
import { local, KEYS } from './storage';
import { applyQuery } from '../utils/queryEngine';
import { createSeed } from '../data/seed';

// A "collection" is a JSON array stored under one localStorage key (like a table).
// Every method returns a Promise, exactly like the REST adapter, so the UI can use
// async/await without caring where the data lives.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const makeId = (name) => `${name}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function readAll(name) {
  const key = KEYS[name];
  const rows = local.read(key);
  if (rows) return rows;
  // First visit: seed this collection (lazily, so each one seeds independently).
  const seeded = createSeed()[name] || [];
  local.write(key, seeded);
  return seeded;
}

export function createLocalCollection(name) {
  const save = (rows) => local.write(KEYS[name], rows);
  const latency = () => (appConfig.simulatedLatencyMs ? wait(appConfig.simulatedLatencyMs) : Promise.resolve());

  return {
    async list(query = {}) {
      await latency();
      return applyQuery(readAll(name), query);
    },

    async get(id) {
      await latency();
      const row = readAll(name).find((r) => r.id === id);
      if (!row) throw Object.assign(new Error(`${name} record not found`), { status: 404 });
      return row;
    },

    // POST
    async create(data) {
      await latency();
      const record = { ...data, id: data.id || makeId(name), createdAt: data.createdAt || new Date().toISOString() };
      save([record, ...readAll(name)]);
      return record;
    },

    // PUT - replaces the whole record (keeps id + createdAt)
    async update(id, data) {
      await latency();
      const rows = readAll(name);
      const existing = rows.find((r) => r.id === id);
      if (!existing) throw Object.assign(new Error(`${name} record not found`), { status: 404 });
      const next = { ...data, id, createdAt: existing.createdAt };
      save(rows.map((r) => (r.id === id ? next : r)));
      return next;
    },

    // PATCH - merges only the supplied fields
    async patch(id, changes) {
      await latency();
      const rows = readAll(name);
      const existing = rows.find((r) => r.id === id);
      if (!existing) throw Object.assign(new Error(`${name} record not found`), { status: 404 });
      const next = { ...existing, ...changes, id };
      save(rows.map((r) => (r.id === id ? next : r)));
      return next;
    },

    // DELETE
    async remove(id) {
      await latency();
      const rows = readAll(name);
      if (!rows.some((r) => r.id === id)) throw Object.assign(new Error(`${name} record not found`), { status: 404 });
      save(rows.filter((r) => r.id !== id));
      return true;
    },
  };
}
