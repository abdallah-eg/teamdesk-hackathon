import Link from 'next/link';
import { requireCtx } from '@/lib/auth';
import { db, type ProblemRow } from '@/lib/db';
import { assignAction, advanceStateAction, createProblemAction, setStateAction, startTimerAction, stopTimerAction } from '@/app/actions/board';
import ImportForm from '@/components/ImportForm';
import { STATES, STATE_LABELS } from '@/lib/validation';
import TimerBadge from '@/components/TimerBadge';
import TopBar from '@/components/TopBar';

export const dynamic = 'force-dynamic';

type Member = { id: string; name: string; role: string };

export default async function BoardPage() {
  const ctx = await requireCtx();
  const d = db();

  const members = d
    .prepare('SELECT id, name, role FROM users WHERE team_id = ? ORDER BY role ASC, name ASC')
    .all(ctx.session.teamId) as Member[];

  const problems = d
    .prepare(
      `SELECT p.*, u.name AS assignee_name,
              (SELECT COUNT(*) FROM notes n WHERE n.problem_id = p.id AND n.team_id = p.team_id) AS note_count
         FROM problems p
         LEFT JOIN users u ON u.id = p.assignee_id AND u.team_id = p.team_id
        WHERE p.team_id = ?
        ORDER BY p.label ASC`,
    )
    .all(ctx.session.teamId) as ProblemRow[];

  const solved = problems.filter((p) => p.state === 'solved').length;
  const running = problems.filter((p) => p.timer_started_at).length;

  return (
    <>
      <TopBar ctx={ctx} />
      <div className="shell">
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <h1>Contest board</h1>
            <p className="muted small" style={{ margin: 0 }}>
              {problems.length} problems · {solved} solved · {running} timer{running === 1 ? '' : 's'} running
            </p>
          </div>
          <span style={{ flex: 1 }} />
          <form action={createProblemAction} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input name="label" placeholder="F" maxLength={4} required style={{ width: 70 }} aria-label="Problem label" />
            <input name="title" placeholder="Problem name (optional)" maxLength={120} style={{ width: 230 }} aria-label="Problem title" />
            <button className="btn" type="submit">Add problem</button>
          </form>
        </div>

        <details className="panel" style={{ marginTop: 14 }}>
          <summary className="small" style={{ cursor: 'pointer' }}>
            Import a contest problem list
          </summary>
          <p className="muted small" style={{ marginBottom: 8 }}>
            One problem per line: <code>A</code>, <code>A Two Sum</code> or <code>A: Two Sum</code>. Problems already on
            the board are skipped.
          </p>
          <ImportForm />
        </details>

        <div className="board">
          {STATES.map((state) => {
            const items = problems.filter((p) => p.state === state);
            return (
              <section className="column" key={state}>
                <h2>
                  <span>{STATE_LABELS[state]}</span>
                  <span className="count">{items.length}</span>
                </h2>
                {items.length === 0 ? <p className="muted small">Empty</p> : null}
                {items.map((p) => (
                  <article className={`card s-${p.state}`} key={p.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span className="label">{p.label}</span>
                      <TimerBadge startedAt={p.timer_started_at} elapsedMs={p.elapsed_ms} />
                    </div>
                    <div className="title">{p.title || 'untitled'}</div>

                    <div className="row">
                      {p.timer_started_at ? (
                        <form action={stopTimerAction} className="inline-form">
                          <input type="hidden" name="problemId" value={p.id} />
                          <button className="btn btn-small" type="submit">Pause</button>
                        </form>
                      ) : (
                        <form action={startTimerAction} className="inline-form">
                          <input type="hidden" name="problemId" value={p.id} />
                          <button className="btn btn-small" type="submit">Start</button>
                        </form>
                      )}
                      <Link className="small" href={`/board/${p.id}`}>
                        Notes {p.note_count ? `(${p.note_count})` : ''}
                      </Link>
                      <form action={advanceStateAction} className="inline-form">
                        <input type="hidden" name="problemId" value={p.id} />
                        <button className="btn btn-small" type="submit">
                          {p.state === 'todo' ? 'Pick up' : p.state === 'review' ? 'Mark solved' : 'Next'}
                        </button>
                      </form>
                    </div>

                    <form action={assignAction} className="row">
                      <input type="hidden" name="problemId" value={p.id} />
                      <select name="assigneeId" defaultValue={p.assignee_id ?? ''} aria-label={`Who is on ${p.label}`}>
                        <option value="">nobody</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                      <button className="btn btn-small" type="submit">Assign</button>
                    </form>

                    <form action={setStateAction} className="row">
                      <input type="hidden" name="problemId" value={p.id} />
                      <select name="state" defaultValue={p.state} aria-label={`State of ${p.label}`}>
                        {STATES.map((s) => (
                          <option key={s} value={s}>{STATE_LABELS[s]}</option>
                        ))}
                      </select>
                      <button className="btn btn-small" type="submit">Move</button>
                    </form>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
