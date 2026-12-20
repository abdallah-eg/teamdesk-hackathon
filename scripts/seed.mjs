// Seeds a demo team plus a second team, so isolation is visible in the demo.
// Run with: npm run seed   (wipes the existing data file first)
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, scryptSync } from 'node:crypto';

const DB_PATH = process.env.TEAMDESK_DB || path.join(process.cwd(), 'data', 'teamdesk.db');
const SCHEMA = fs.readFileSync(path.join(process.cwd(), 'lib', 'schema.sql'), 'utf8');

function hashPin(pin) {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 32);
  return `${salt.toString('hex')}:${hash.toString('hex')}`;
}

function newId(prefix) {
  return `${prefix}_${randomBytes(9).toString('base64url')}`;
}

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(DB_PATH + suffix, { force: true });
}

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(SCHEMA);

const now = Date.now();
const teamA = 'team_smartcoders';
const teamB = 'team_nightowls';

const insertTeam = db.prepare('INSERT INTO teams (id, name, created_at) VALUES (?, ?, ?)');
insertTeam.run(teamA, 'Smart coders', now);
insertTeam.run(teamB, 'Night Owls', now);

const insertUser = db.prepare(
  'INSERT INTO users (id, team_id, name, handle, role, pin_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
);
const users = {
  abdallah: { id: 'usr_abdallah', team: teamA, name: 'Abdallah Mohamed', handle: 'abdallah', role: 'leader', pin: '1234' },
  eman: { id: 'usr_eman', team: teamA, name: 'Eman Elmaghraby', handle: 'eman', role: 'member', pin: '2345' },
  adel: { id: 'usr_adel', team: teamA, name: 'Abdallah Adel', handle: 'adel', role: 'member', pin: '3456' },
  sara: { id: 'usr_sara', team: teamB, name: 'Sara Fathy', handle: 'sara', role: 'leader', pin: '1111' },
};
for (const u of Object.values(users)) {
  insertUser.run(u.id, u.team, u.name, u.handle, u.role, hashPin(u.pin), now);
}

const insertProblem = db.prepare(
  `INSERT INTO problems (id, team_id, label, title, state, assignee_id, timer_started_at, elapsed_ms, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);

const problemsA = [
  { label: 'A', title: 'Warm up: sum of two', state: 'solved', who: 'eman', elapsed: 9 * 60 * 1000, running: false },
  { label: 'B', title: 'Grid paths with obstacles', state: 'working', who: 'abdallah', elapsed: 22 * 60 * 1000, running: true },
  { label: 'C', title: 'Segment tree, range add', state: 'stuck', who: 'adel', elapsed: 41 * 60 * 1000, running: false },
  { label: 'D', title: 'Shortest path, negative edges', state: 'review', who: 'eman', elapsed: 17 * 60 * 1000, running: false },
  { label: 'E', title: '', state: 'todo', who: null, elapsed: 0, running: false },
];
const ids = {};
for (const p of problemsA) {
  const id = newId('prb');
  ids[p.label] = id;
  insertProblem.run(
    id,
    teamA,
    p.label,
    p.title,
    p.state,
    p.who ? users[p.who].id : null,
    p.running ? now - 5 * 60 * 1000 : null,
    p.elapsed,
    now,
    now,
  );
}
for (const label of ['A', 'B']) {
  insertProblem.run(newId('prb'), teamB, label, `Night Owls problem ${label}`, 'todo', null, null, 0, now, now);
}

const insertNote = db.prepare(
  'INSERT INTO notes (id, team_id, problem_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
);
insertNote.run(
  newId('note'),
  teamA,
  ids.B,
  users.abdallah.id,
  'Prefix sums on the diagonal, then a rolling window. WA on the sample because of an off-by-one at the last row.',
  now - 12 * 60 * 1000,
);
insertNote.run(
  newId('note'),
  teamA,
  ids.C,
  users.adel.id,
  'Lazy propagation bug: pushing the child value twice when the node is a leaf. Rewriting the push helper.',
  now - 25 * 60 * 1000,
);

const insertEvent = db.prepare(
  'INSERT INTO events (id, team_id, actor_id, problem_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
);
// The detail column stores what happened (see lib/eventtext.ts), so the seeded
// log reads in whichever language the board is showing.
const detail = (params) => 'v1:' + JSON.stringify(params);
insertEvent.run(newId('ev'), teamA, users.abdallah.id, ids.A, 'problem.state', detail({ label: 'A', from: 'working', to: 'solved' }), now - 40 * 60 * 1000);
insertEvent.run(newId('ev'), teamA, users.eman.id, ids.B, 'problem.assign', detail({ label: 'B', name: 'Abdallah Mohamed' }), now - 30 * 60 * 1000);
insertEvent.run(newId('ev'), teamA, users.abdallah.id, ids.B, 'timer.start', detail({ label: 'B' }), now - 5 * 60 * 1000);
insertEvent.run(newId('ev'), teamA, users.adel.id, ids.C, 'note.add', detail({ label: 'C' }), now - 25 * 60 * 1000);

console.log(`Seeded ${DB_PATH}`);
console.log('Smart coders: abdallah/1234 (leader), eman/2345, adel/3456');
console.log('Night Owls: sara/1111');
db.close();
