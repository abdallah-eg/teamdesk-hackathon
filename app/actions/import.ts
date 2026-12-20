'use server';

import { revalidatePath } from 'next/cache';
import { requireCtx } from '@/lib/auth';
import { db } from '@/lib/db';
import { newId } from '@/lib/ids';
import { guardMutation, secondsUntil } from '@/lib/ratelimit';
import { copyFor } from '@/lib/copy';
import { encodeEventDetail } from '@/lib/eventtext';
import { readLocale } from '@/lib/locale';
import { importListSchema } from '@/lib/validation';

export type ImportState = { error?: string; added?: number; skipped?: number };

/**
 * Paste a contest problem list and get the whole board in one go.
 * One problem per line: "A", "A Two Sum", or "A: Two Sum".
 */
export async function importProblemsAction(
  _prev: ImportState | null,
  formData: FormData,
): Promise<ImportState> {
  const ctx = await requireCtx();
  const copy = copyFor(await readLocale());
  const budget = guardMutation(ctx.user.id);
  if (!budget.allowed) {
    return { error: copy.errors.tooMany(secondsUntil(budget.retryAfterMs)) };
  }
  const parsed = importListSchema.safeParse({ list: formData.get('list') ?? '' });
  if (!parsed.success) return { error: copy.errors.listEmpty };

  const rows: { label: string; title: string }[] = [];
  const seen = new Set<string>();
  for (const rawLine of parsed.data.list.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^([A-Za-z0-9]{1,4})\s*[).:-]?\s*(.*)$/);
    if (!match) return { error: copy.errors.listUnreadable(line.slice(0, 40)) };
    const label = match[1].toUpperCase();
    if (seen.has(label)) continue;
    seen.add(label);
    rows.push({ label, title: (match[2] ?? '').trim().slice(0, 120) });
  }
  if (rows.length === 0) return { error: copy.errors.listEmptyAfterParse };
  if (rows.length > 26) return { error: copy.errors.listTooLong };

  const d = db();
  const teamId = ctx.session.teamId;
  const existing = new Set(
    (d.prepare('SELECT label FROM problems WHERE team_id = ?').all(teamId) as { label: string }[]).map((r) => r.label),
  );

  const insert = d.prepare(
    `INSERT INTO problems (id, team_id, label, title, state, assignee_id, timer_started_at, elapsed_ms, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'todo', NULL, NULL, 0, ?, ?)`,
  );
  const log = d.prepare(
    'INSERT INTO events (id, team_id, actor_id, problem_id, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );

  let added = 0;
  let skipped = 0;
  const now = Date.now();
  d.transaction(() => {
    for (const row of rows) {
      if (existing.has(row.label)) {
        skipped += 1;
        continue;
      }
      const id = newId('prb');
      insert.run(id, teamId, row.label, row.title, now, now);
      log.run(
        newId('ev'),
        teamId,
        ctx.user.id,
        id,
        'problem.create',
        encodeEventDetail({ label: row.label, imported: true }),
        now,
      );
      added += 1;
    }
  })();

  revalidatePath('/board');
  revalidatePath('/log');
  return { added, skipped };
}
