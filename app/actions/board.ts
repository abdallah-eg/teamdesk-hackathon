'use server';

import { revalidatePath } from 'next/cache';
import { requireCtx } from '@/lib/auth';
import { db } from '@/lib/db';
import { newId } from '@/lib/ids';
import { guardMutation, secondsUntil } from '@/lib/ratelimit';
import { copyFor } from '@/lib/copy';
import { encodeEventDetail } from '@/lib/eventtext';
import { readLocale } from '@/lib/locale';
import {
  NEXT_STATE,
  assignSchema,
  createProblemSchema,
  noteSchema,
  setStateSchema,
  timerSchema,
} from '@/lib/validation';

type CtxLike = Awaited<ReturnType<typeof requireCtx>>;

/**
 * The change log stores what happened, not a sentence in one language: the
 * detail is a small payload that each reader's language renders on its own.
 */
function logEvent(ctx: CtxLike, problemId: string | null, action: string, detail: string): void {
  db()
    .prepare(
      `INSERT INTO events (id, team_id, actor_id, problem_id, action, detail, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(newId('ev'), ctx.session.teamId, ctx.user.id, problemId, action, detail, Date.now());
}

/** Problems are only ever read or written through a team filter. */
function ownProblem(ctx: CtxLike, problemId: string) {
  return db()
    .prepare('SELECT * FROM problems WHERE id = ? AND team_id = ?')
    .get(problemId, ctx.session.teamId) as
    | { id: string; label: string; state: string; assignee_id: string | null; timer_started_at: number | null; elapsed_ms: number }
    | undefined;
}

function refresh(problemId: string) {
  revalidatePath('/board');
  revalidatePath(`/board/${problemId}`);
  revalidatePath('/log');
}

export async function createProblemAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = createProblemSchema.safeParse({
    label: formData.get('label') ?? '',
    title: formData.get('title') ?? '',
  });
  if (!parsed.success) return;
  const label = parsed.data.label.toUpperCase();
  const duplicate = db()
    .prepare('SELECT 1 AS hit FROM problems WHERE team_id = ? AND label = ?')
    .get(ctx.session.teamId, label);
  if (duplicate) return;
  const now = Date.now();
  const id = newId('prb');
  db()
    .prepare(
      `INSERT INTO problems (id, team_id, label, title, state, assignee_id, timer_started_at, elapsed_ms, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'todo', NULL, NULL, 0, ?, ?)`,
    )
    .run(id, ctx.session.teamId, label, parsed.data.title ?? '', now, now);
  logEvent(ctx, id, 'problem.create', encodeEventDetail({ label }));
  refresh(id);
}

export async function setStateAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = setStateSchema.safeParse({
    problemId: formData.get('problemId'),
    state: formData.get('state'),
  });
  if (!parsed.success) return;
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem) return;
  if (problem.state === parsed.data.state) return;
  db()
    .prepare('UPDATE problems SET state = ?, updated_at = ? WHERE id = ? AND team_id = ?')
    .run(parsed.data.state, Date.now(), problem.id, ctx.session.teamId);
  logEvent(
    ctx,
    problem.id,
    'problem.state',
    encodeEventDetail({ label: problem.label, from: problem.state, to: parsed.data.state }),
  );
  refresh(problem.id);
}

export async function assignAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = assignSchema.safeParse({
    problemId: formData.get('problemId'),
    assigneeId: formData.get('assigneeId') ?? '',
  });
  if (!parsed.success) return;
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem) return;

  let assigneeId: string | null = null;
  let assigneeName = '';
  if (parsed.data.assigneeId) {
    const member = db()
      .prepare('SELECT id, name FROM users WHERE id = ? AND team_id = ?')
      .get(parsed.data.assigneeId, ctx.session.teamId) as { id: string; name: string } | undefined;
    if (!member) return;
    assigneeId = member.id;
    assigneeName = member.name;
  }

  db()
    .prepare('UPDATE problems SET assignee_id = ?, updated_at = ? WHERE id = ? AND team_id = ?')
    .run(assigneeId, Date.now(), problem.id, ctx.session.teamId);
  logEvent(ctx, problem.id, 'problem.assign', encodeEventDetail({ label: problem.label, name: assigneeName }));
  refresh(problem.id);
}

export async function advanceStateAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = timerSchema.safeParse({ problemId: formData.get('problemId') });
  if (!parsed.success) return;
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem) return;
  const next = NEXT_STATE[problem.state as keyof typeof NEXT_STATE];
  if (!next || next === problem.state) return;
  db()
    .prepare('UPDATE problems SET state = ?, updated_at = ? WHERE id = ? AND team_id = ?')
    .run(next, Date.now(), problem.id, ctx.session.teamId);
  logEvent(
    ctx,
    problem.id,
    'problem.state',
    encodeEventDetail({ label: problem.label, from: problem.state, to: next }),
  );
  refresh(problem.id);
}

export async function startTimerAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = timerSchema.safeParse({ problemId: formData.get('problemId') });
  if (!parsed.success) return;
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem || problem.timer_started_at) return;
  const now = Date.now();
  db()
    .prepare('UPDATE problems SET timer_started_at = ?, updated_at = ? WHERE id = ? AND team_id = ?')
    .run(now, now, problem.id, ctx.session.teamId);
  logEvent(ctx, problem.id, 'timer.start', encodeEventDetail({ label: problem.label }));
  refresh(problem.id);
}

export async function stopTimerAction(formData: FormData): Promise<void> {
  const ctx = await requireCtx();
  if (!guardMutation(ctx.user.id).allowed) return;
  const parsed = timerSchema.safeParse({ problemId: formData.get('problemId') });
  if (!parsed.success) return;
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem || !problem.timer_started_at) return;
  const now = Date.now();
  const elapsed = problem.elapsed_ms + Math.max(0, now - problem.timer_started_at);
  db()
    .prepare('UPDATE problems SET timer_started_at = NULL, elapsed_ms = ?, updated_at = ? WHERE id = ? AND team_id = ?')
    .run(elapsed, now, problem.id, ctx.session.teamId);
  logEvent(
    ctx,
    problem.id,
    'timer.stop',
    encodeEventDetail({ label: problem.label, duration: formatDuration(elapsed) }),
  );
  refresh(problem.id);
}

export async function addNoteAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  const ctx = await requireCtx();
  const copy = copyFor(await readLocale());
  const budget = guardMutation(ctx.user.id);
  if (!budget.allowed) {
    return { error: copy.errors.tooMany(secondsUntil(budget.retryAfterMs)) };
  }
  const parsed = noteSchema.safeParse({
    problemId: formData.get('problemId'),
    body: formData.get('body') ?? '',
  });
  if (!parsed.success) {
    const tooLong = parsed.error.issues[0]?.code === 'too_big';
    return { error: tooLong ? copy.errors.noteTooLong : copy.errors.noteEmpty };
  }
  const problem = ownProblem(ctx, parsed.data.problemId);
  if (!problem) return { error: copy.errors.problemNotFound };
  db()
    .prepare('INSERT INTO notes (id, team_id, problem_id, author_id, body, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(newId('note'), ctx.session.teamId, problem.id, ctx.user.id, parsed.data.body, Date.now());
  logEvent(ctx, problem.id, 'note.add', encodeEventDetail({ label: problem.label }));
  refresh(problem.id);
  return {};
}

function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
}
