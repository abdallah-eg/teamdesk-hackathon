import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireCtx } from '@/lib/auth';
import { db, type EventRow, type NoteRow, type ProblemRow } from '@/lib/db';
import { addNoteAction, assignAction, setStateAction, startTimerAction, stopTimerAction } from '@/app/actions/board';
import { STATES } from '@/lib/validation';
import { copyFor } from '@/lib/copy';
import { renderEventDetail } from '@/lib/eventtext';
import { formatDateTime } from '@/lib/format';
import { readLocale } from '@/lib/locale';
import NoteForm from '@/components/NoteForm';
import TimerBadge from '@/components/TimerBadge';
import TopBar from '@/components/TopBar';

export const dynamic = 'force-dynamic';

export default async function ProblemPage({ params }: { params: Promise<{ problemId: string }> }) {
  const { problemId } = await params;
  const ctx = await requireCtx();
  const locale = await readLocale();
  const copy = copyFor(locale);
  const d = db();
  const teamId = ctx.session.teamId;

  const problem = d
    .prepare(
      `SELECT p.*, u.name AS assignee_name
         FROM problems p LEFT JOIN users u ON u.id = p.assignee_id AND u.team_id = p.team_id
        WHERE p.id = ? AND p.team_id = ?`,
    )
    .get(problemId, teamId) as ProblemRow | undefined;
  if (!problem) notFound();

  const members = d
    .prepare('SELECT id, name, role FROM users WHERE team_id = ? ORDER BY role ASC, name ASC')
    .all(teamId) as { id: string; name: string; role: string }[];

  const notes = d
    .prepare(
      `SELECT n.*, u.name AS author_name FROM notes n JOIN users u ON u.id = n.author_id
        WHERE n.problem_id = ? AND n.team_id = ? ORDER BY n.created_at DESC`,
    )
    .all(problem.id, teamId) as NoteRow[];

  const events = d
    .prepare(
      `SELECT e.*, u.name AS actor_name FROM events e LEFT JOIN users u ON u.id = e.actor_id
        WHERE e.problem_id = ? AND e.team_id = ? ORDER BY e.created_at DESC LIMIT 40`,
    )
    .all(problem.id, teamId) as EventRow[];

  return (
    <>
      <TopBar ctx={ctx} locale={locale} path={`/board/${problem.id}`} />
      <div className="shell">
        <p className="small"><Link href="/board">{copy.problem.back}</Link></p>
        <div style={{ display: 'flex', gap: 14, alignItems: 'baseline', flexWrap: 'wrap' }}>
          <h1>
            {problem.label} · {problem.title || copy.board.untitled}
          </h1>
          <span className="pill">{copy.states[problem.state]}</span>
          <TimerBadge startedAt={problem.timer_started_at} elapsedMs={problem.elapsed_ms} />
        </div>
        <p className="muted small">
          {copy.problem.onIt(problem.assignee_name ?? copy.board.nobody)} ·{' '}
          {copy.problem.created(formatDateTime(problem.created_at, locale))}
        </p>

        <div className="grid-2">
          <div>
            <div className="panel">
              <h3>{copy.problem.notes}</h3>
              <NoteForm problemId={problem.id} locale={locale} />
              <div style={{ marginTop: 12 }}>
                {notes.length === 0 ? <p className="muted small">{copy.problem.emptyNotes}</p> : null}
                {notes.map((n) => (
                  <div className="note" key={n.id}>
                    <div className="meta">
                      {n.author_name} · {formatDateTime(n.created_at, locale)}
                    </div>
                    <p>{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="panel">
              <h3>{copy.problem.controls}</h3>
              <form action={problem.timer_started_at ? stopTimerAction : startTimerAction} className="row">
                <input type="hidden" name="problemId" value={problem.id} />
                <button className="btn" type="submit">
                  {problem.timer_started_at ? copy.problem.pauseTimer : copy.problem.startTimer}
                </button>
              </form>

              <form action={setStateAction} className="stack" style={{ marginTop: 12 }}>
                <input type="hidden" name="problemId" value={problem.id} />
                <label className="stack small" style={{ gap: 4 }}>
                  <span className="muted">{copy.problem.state}</span>
                  <select name="state" defaultValue={problem.state}>
                    {STATES.map((s) => (
                      <option key={s} value={s}>{copy.states[s]}</option>
                    ))}
                  </select>
                </label>
                <button className="btn btn-small" type="submit">{copy.problem.saveState}</button>
              </form>

              <form action={assignAction} className="stack" style={{ marginTop: 12 }}>
                <input type="hidden" name="problemId" value={problem.id} />
                <label className="stack small" style={{ gap: 4 }}>
                  <span className="muted">{copy.problem.assignee}</span>
                  <select name="assigneeId" defaultValue={problem.assignee_id ?? ''}>
                    <option value="">{copy.board.nobody}</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </label>
                <button className="btn btn-small" type="submit">{copy.problem.saveAssignee}</button>
              </form>
            </div>

            <div className="panel">
              <h3>{copy.problem.changeLog}</h3>
              {events.length === 0 ? <p className="muted small">{copy.problem.emptyLog}</p> : null}
              {events.map((e) => (
                <div className="note" key={e.id}>
                  <div className="meta">
                    {formatDateTime(e.created_at, locale)} · {e.actor_name ?? copy.log.system}
                  </div>
                  <p>{renderEventDetail(copy, e.action, e.detail)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
