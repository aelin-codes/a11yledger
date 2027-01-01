// Reset the local SQLite database and re-seed the fictional demo workspace.
// Stop the running server first (Ctrl+C) so the file is not in use.
import fs from 'node:fs';
import path from 'node:path';
import { createStore } from '../src/store.js';
import { seedIfEmpty } from '../src/seed.js';

const target = process.env.A11YLEDGER_DB || path.resolve('data/a11yledger.db');
if (target === ':memory:') {
  console.error('Refusing to reset an in-memory database. Unset A11YLEDGER_DB or point it at a file.');
  process.exit(1);
}
for (const suffix of ['', '-wal', '-shm']) {
  try { fs.rmSync(target + suffix, { force: true }); } catch {}
}
fs.mkdirSync(path.dirname(target), { recursive: true });
const store = createStore(target);
const seeded = seedIfEmpty(store);
const sites = store.listSites();
const reports = store.listReports();
console.log(`Database reset: ${target}`);
console.log(`Seeded: ${seeded ? 'yes' : 'no'} · ${sites.length} demo sites · ${reports.length} sample reports · ${store.listLeads(500).length} leads`);
console.log('Start the app with: npm start');
store.close();
