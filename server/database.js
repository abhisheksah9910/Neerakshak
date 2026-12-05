// ============================================================
// database.js - SQLite connection, tables and starter data
// better-sqlite3 is SYNCHRONOUS: db.prepare(sql).all() returns rows directly,
// no callbacks or await needed. That keeps the server code short.
// ============================================================
import Database from 'better-sqlite3';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// On Vercel, the deployment directory is read-only; os.tmpdir() (/tmp) is writable.
const defaultFile = process.env.VERCEL
  ? path.join(os.tmpdir(), 'neerakshak.db')
  : path.join(here, 'neerakshak.db');
// The database is one file. DATABASE_FILE can change where it lives (see .env.example).
const file = process.env.DATABASE_FILE || defaultFile;

const db = new Database(file);
db.pragma('journal_mode = WAL'); // safer, faster writes
db.pragma('foreign_keys = ON'); // make FOREIGN KEY rules really work

// CHECK(...) rules make the database refuse bad data, even if the API had a bug.
db.exec(`
  CREATE TABLE IF NOT EXISTS requests (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL,
    location       TEXT    NOT NULL,
    people_affected INTEGER NOT NULL CHECK (people_affected > 0),
    severity       TEXT    NOT NULL CHECK (severity IN ('Low','Medium','High','Critical')),
    status         TEXT    NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','In Progress','Rescued')),
    contact_phone  TEXT    NOT NULL DEFAULT '',
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  );

  CREATE TABLE IF NOT EXISTS resources (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    category   TEXT    NOT NULL CHECK (category IN ('Boat','Food','Water','Medical','Other')),
    quantity   INTEGER NOT NULL CHECK (quantity >= 0),   -- stock can never go negative
    unit       TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  );

  CREATE TABLE IF NOT EXISTS allocations (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id  INTEGER NOT NULL REFERENCES requests(id)  ON DELETE CASCADE,
    resource_id INTEGER NOT NULL REFERENCES resources(id) ON DELETE RESTRICT,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  );

  CREATE TABLE IF NOT EXISTS operations (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    team_name  TEXT    NOT NULL,
    location   TEXT    NOT NULL,
    status     TEXT    NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned','In Progress','Completed')),
    created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
  );
`);

// ---------- Starter data (only when the database is brand new) ----------
const isEmpty = db.prepare('SELECT COUNT(*) AS n FROM requests').get().n === 0
  && db.prepare('SELECT COUNT(*) AS n FROM resources').get().n === 0;

if (isEmpty) {
  const addRequest = db.prepare(
    'INSERT INTO requests (name, location, people_affected, severity, status, contact_phone) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const addResource = db.prepare('INSERT INTO resources (name, category, quantity, unit) VALUES (?, ?, ?, ?)');
  const addAllocation = db.prepare('INSERT INTO allocations (request_id, resource_id, quantity) VALUES (?, ?, ?)');
  const addOperation = db.prepare('INSERT INTO operations (request_id, team_name, location, status) VALUES (?, ?, ?, ?)');

  db.transaction(() => {
    addRequest.run('Ramesh Yadav', 'Basantpur, Supaul', 120, 'Critical', 'In Progress', '9876543210');
    addRequest.run('Sunita Devi', 'Kursela, Katihar', 60, 'High', 'In Progress', '');
    addRequest.run('Mohd. Alam', 'Raniganj, Araria', 35, 'Medium', 'Pending', '');
    addRequest.run('Geeta Kumari', 'Kishanganj Town', 18, 'Low', 'Rescued', '');
    addRequest.run('Anil Mandal', 'Barari, Bhagalpur', 90, 'High', 'Pending', '');
    addRequest.run('Pooja Sharma', 'Saharsa Bazaar', 45, 'Medium', 'Pending', '');

    // Stock below is the quantity LEFT AFTER the starter allocations below.
    addResource.run('Rescue boats', 'Boat', 7, 'boats');
    addResource.run('Food packets', 'Food', 840, 'packets');
    addResource.run('Drinking water', 'Water', 1800, 'bottles');
    addResource.run('First aid kits', 'Medical', 70, 'kits');
    addResource.run('Life jackets', 'Other', 150, 'jackets');
    addResource.run('Tarpaulin sheets', 'Other', 8, 'sheets');

    addAllocation.run(1, 1, 3); // 3 boats  -> request 1
    addAllocation.run(1, 2, 160); // food    -> request 1
    addAllocation.run(2, 4, 10); // kits     -> request 2

    addOperation.run(1, 'NDRF Team Alpha', 'Basantpur, Supaul', 'In Progress');
    addOperation.run(2, 'SDRF Team Bravo', 'Kursela, Katihar', 'In Progress');
    addOperation.run(4, 'Local Boat Team', 'Kishanganj Town', 'Completed');
  })();
}

export default db;
