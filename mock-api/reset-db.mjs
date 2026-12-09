// Generates mock-api/db.json from the same seed data the browser uses.
// Usage: node mock-api/reset-db.mjs            (always overwrite)
//        node mock-api/reset-db.mjs --if-missing (only create when absent)
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createSeed } from '../src/data/seed.js';

const target = join(dirname(fileURLToPath(import.meta.url)), 'db.json');
if (process.argv.includes('--if-missing') && existsSync(target)) {
  console.log('db.json already exists - leaving it alone (run `npm run api:reset` to restore samples).');
} else {
  writeFileSync(target, JSON.stringify(createSeed(), null, 2));
  console.log('mock-api/db.json written with fresh sample data.');
}
