import { redirect } from 'next/navigation';
import { db, type TeamRow, type UserRow } from './db';
import { readSession, type Session } from './session';

export type Ctx = { session: Session; user: UserRow; team: TeamRow };

/**
 * The only way pages and actions learn who is acting.
 * The session carries the user and team ids; both are re-checked against the
 * database so a stale or tampered cookie cannot point at another team's rows.
 */
export async function requireCtx(): Promise<Ctx> {
  const session = await readSession();
  if (!session) redirect('/login');
  const row = db()
    .prepare(
      `SELECT u.*, t.name AS team_name, t.created_at AS team_created_at
         FROM users u JOIN teams t ON t.id = u.team_id
        WHERE u.id = ? AND u.team_id = ?`,
    )
    .get(session.userId, session.teamId) as (UserRow & { team_name: string; team_created_at: number }) | undefined;
  if (!row) redirect('/login');
  return {
    session,
    user: row,
    team: { id: row.team_id, name: row.team_name, created_at: row.team_created_at },
  };
}
