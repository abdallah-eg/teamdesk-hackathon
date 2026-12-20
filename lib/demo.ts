import { db } from './db';
import { encodeEventDetail } from './eventtext';
import { newId } from './ids';

/**
 * The demo board: what a team sees after `npm run seed`, and what the reset
 * button puts back. Scoped to one team, so a second team's board is untouched.
 */
const DEMO_PROBLEMS = [
  { label: 'A', title: 'Warm up: sum of two', state: 'solved', member: 'eman', minutes: 9 },
  { label: 'B', title: 'Grid paths with obstacles', state: 'working', member: 'abdallah', minutes: 22 },
  { label: 'C', title: 'Segment tree, range add', state: 'stuck', member: 'adel', minutes: 41 },
  { label: 'D', title: 'Shortest path, negative edges', state: 'review', member: 'eman', minutes: 17 },
  { label: 'E', title: '', state: 'todo', member: null, minutes: 0 },
] as const;

export function resetDemoBoard(teamId: string, actorId: string): void {
  const d = db();
  const now = Date.now();

  const members = d
    .prepare('SELECT id, name, handle FROM users WHERE team_id = ?')
    .all(teamId) as { id: string; name: string; handle: string }[];
  const byHandle = new Map(members.map((m) => [m.handle, m]));

  const insertProblem = d.prepare(
    `INSERT INTO problems (id, team_id, label, title, state, assignee_id, timer_started_at, elapsed_ms, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
  );
  const log = d.prepare(
    'INSERT INTO events (id, team_id, actor_id, problem_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );

  d.transaction(() => {
    // notes and events cascade from problems; the board's own log rows go too
    d.prepare('DELETE FROM problems WHERE team_id = ?').run(teamId);
    d.prepare('DELETE FROM events WHERE team_id = ?').run(teamId);

    const ids = new Map<string, string>();
    for (const p of DEMO_PROBLEMS) {
      const id = newId('prb');
      ids.set(p.label, id);
      const member = p.member ? byHandle.get(p.member) : undefined;
      insertProblem.run(id, teamId, p.label, p.title, p.state, member?.id ?? null, p.minutes * 60 * 1000, now, now);
      log.run(newId('ev'), teamId, actorId, id, 'problem.create', encodeEventDetail({ label: p.label }), now);
    }

    const noteB = ids.get('B');
    if (noteB) {
      d.prepare(
        'INSERT INTO notes (id, team_id, problem_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      ).run(
        newId('note'),
        teamId,
        noteB,
        byHandle.get('abdallah')?.id ?? actorId,
        'Prefix sums on the diagonal, then a rolling window. WA on the sample because of an off-by-one at the last row.',
        now - 12 * 60 * 1000,
      );
    }
    log.run(newId('ev'), teamId, actorId, null, 'board.reset', encodeEventDetail({}), now);
  })();
}
