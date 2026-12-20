import Link from 'next/link';
import { requireCtx } from '@/lib/auth';
import { db, type ProblemRow } from '@/lib/db';
import { assignAction, advanceStateAction, createProblemAction, setStateAction, startTimerAction, stopTimerAction } from '@/app/actions/board';
import { STATES } from '@/lib/validation';
import { copyFor } from '@/lib/copy';
import { readLocale } from '@/lib/locale';
import AutoRefresh from '@/components/AutoRefresh';
import ImportForm from '@/components/ImportForm';
import ResetForm from '@/components/ResetForm';
import TimerBadge from '@/components/TimerBadge';
import TopBar from '@/components/TopBar';

export const dynamic = 'force-dynamic';

type Member = { id: string; name: string; role: string };

export default async function BoardPage() {
  const ctx = await requireCtx();
  const locale = await readLocale();
  const copy = copyFor(locale);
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
      <TopBar ctx={ctx} locale={locale} path="/board" />
      <div className="shell">
        <AutoRefresh seconds={5} />
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <h1>{copy.board.title}</h1>
            <p className="muted small" style={{ margin: 0 }}>{copy.board.summary(problems.length, solved, running)}</p>
          </div>
          <span style={{ flex: 1 }} />
          <form action={createProblemAction} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input name="label" placeholder="F" maxLength={4} required style={{ width: 70 }} aria-label={copy.board.addLabel} dir="ltr" />
            <input name="title" placeholder={copy.board.addTitle} maxLength={120} style={{ width: 230 }} aria-label={copy.board.addTitle} />
            <button className="btn" type="submit">{copy.board.add}</button>
          </form>
        </div>

        <details className="panel" style={{ marginTop: 14 }}>
          <summary className="small" style={{ cursor: 'pointer' }}>{copy.board.importSummary}</summary>
          <p className="muted small" style={{ marginBottom: 8 }}>{copy.board.importHint}</p>
          <ImportForm locale={locale} />
        </details>

        <details className="panel" style={{ marginTop: 10 }}>
          <summary className="small" style={{ cursor: 'pointer' }}>{copy.board.resetSummary}</summary>
          <p className="muted small" style={{ marginBottom: 8 }}>{copy.board.resetHint}</p>
          <ResetForm locale={locale} />
        </details>

        <div className="board">
          {STATES.map((state) => {
            const items = problems.filter((p) => p.state === state);
            return (
              <section className="column" key={state}>
                <h2>
                  <span>{copy.states[state]}</span>
                  <span className="count">{items.length}</span>
                </h2>
                {items.length === 0 ? <p className="muted small">{copy.board.empty}</p> : null}
                {items.map((p) => (
                  <article className={`card s-${p.state}`} key={p.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span className="label">{p.label}</span>
                      <TimerBadge startedAt={p.timer_started_at} elapsedMs={p.elapsed_ms} />
                    </div>
                    <div className="title">{p.title || copy.board.untitled}</div>

                    <div className="row">
                      {p.timer_started_at ? (
                        <form action={stopTimerAction} className="inline-form">
                          <input type="hidden" name="problemId" value={p.id} />
                          <button className="btn btn-small" type="submit">{copy.board.pause}</button>
                        </form>
                      ) : (
                        <form action={startTimerAction} className="inline-form">
                          <input type="hidden" name="problemId" value={p.id} />
                          <button className="btn btn-small" type="submit">{copy.board.start}</button>
                        </form>
                      )}
                      <Link className="small" href={`/board/${p.id}`}>
                        {copy.board.notes} {p.note_count ? `(${p.note_count})` : ''}
                      </Link>
                      <form action={advanceStateAction} className="inline-form">
                        <input type="hidden" name="problemId" value={p.id} />
                        <button className="btn btn-small" type="submit">
                          {p.state === 'todo' ? copy.board.pickUp : p.state === 'review' ? copy.board.markSolved : copy.board.next}
                        </button>
                      </form>
                    </div>

                    <form action={assignAction} className="row">
                      <input type="hidden" name="problemId" value={p.id} />
                      <select name="assigneeId" defaultValue={p.assignee_id ?? ''} aria-label={`${copy.board.assign} ${p.label}`}>
                        <option value="">{copy.board.nobody}</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                      <button className="btn btn-small" type="submit">{copy.board.assign}</button>
                    </form>

                    <form action={setStateAction} className="row">
                      <input type="hidden" name="problemId" value={p.id} />
                      <select name="state" defaultValue={p.state} aria-label={`${copy.board.move} ${p.label}`}>
                        {STATES.map((s) => (
                          <option key={s} value={s}>{copy.states[s]}</option>
                        ))}
                      </select>
                      <button className="btn btn-small" type="submit">{copy.board.move}</button>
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
