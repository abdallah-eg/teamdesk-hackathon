import { requireCtx } from '@/lib/auth';
import { db, type EventRow } from '@/lib/db';
import TopBar from '@/components/TopBar';

export const dynamic = 'force-dynamic';

export default async function LogPage() {
  const ctx = await requireCtx();
  const events = db()
    .prepare(
      `SELECT e.*, u.name AS actor_name, p.label AS problem_label
         FROM events e
         LEFT JOIN users u ON u.id = e.actor_id
         LEFT JOIN problems p ON p.id = e.problem_id AND p.team_id = e.team_id
        WHERE e.team_id = ?
        ORDER BY e.created_at DESC
        LIMIT 100`,
    )
    .all(ctx.session.teamId) as EventRow[];

  return (
    <>
      <TopBar ctx={ctx} />
      <div className="shell">
        <h1>Change log</h1>
        <p className="muted small">Every change on this team&apos;s board, newest first. Last 100 entries.</p>
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>Problem</th>
                <th>Change</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="muted small">{new Date(e.created_at).toLocaleString('en-GB')}</td>
                  <td>{e.actor_name ?? 'system'}</td>
                  <td>{e.problem_label ?? '—'}</td>
                  <td>{e.detail}</td>
                </tr>
              ))}
              {events.length === 0 ? (
                <tr>
                  <td colSpan={4} className="muted">No changes yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
