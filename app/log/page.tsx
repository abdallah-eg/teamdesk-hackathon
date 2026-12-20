import { requireCtx } from '@/lib/auth';
import { db, type EventRow } from '@/lib/db';
import { copyFor } from '@/lib/copy';
import { renderEventDetail } from '@/lib/eventtext';
import { formatDateTime } from '@/lib/format';
import { readLocale } from '@/lib/locale';
import TopBar from '@/components/TopBar';

export const dynamic = 'force-dynamic';

export default async function LogPage() {
  const ctx = await requireCtx();
  const locale = await readLocale();
  const copy = copyFor(locale);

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
      <TopBar ctx={ctx} locale={locale} path="/log" />
      <div className="shell">
        <h1>{copy.log.title}</h1>
        <p className="muted small">{copy.log.subtitle}</p>
        <div className="panel">
          <table>
            <thead>
              <tr>
                <th>{copy.log.when}</th>
                <th>{copy.log.who}</th>
                <th>{copy.log.problem}</th>
                <th>{copy.log.change}</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td className="muted small">{formatDateTime(e.created_at, locale)}</td>
                  <td>{e.actor_name ?? copy.log.system}</td>
                  <td>{e.problem_label ?? '—'}</td>
                  <td>{renderEventDetail(copy, e.action, e.detail)}</td>
                </tr>
              ))}
              {events.length === 0 ? (
                <tr>
                  <td colSpan={4} className="muted">{copy.log.empty}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
