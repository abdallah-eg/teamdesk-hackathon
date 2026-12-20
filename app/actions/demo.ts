'use server';

import { revalidatePath } from 'next/cache';
import { requireCtx } from '@/lib/auth';
import { resetDemoBoard } from '@/lib/demo';
import { guardMutation, secondsUntil } from '@/lib/ratelimit';
import { copyFor } from '@/lib/copy';
import { readLocale } from '@/lib/locale';

export type ResetState = { error?: string; done?: boolean };

export async function resetDemoAction(_prev: ResetState | null): Promise<ResetState> {
  const ctx = await requireCtx();
  const copy = copyFor(await readLocale());
  const budget = guardMutation(ctx.user.id);
  if (!budget.allowed) {
    return { error: copy.errors.tooMany(secondsUntil(budget.retryAfterMs)) };
  }
  if (ctx.user.role !== 'leader') return { error: copy.errors.onlyLeader };
  resetDemoBoard(ctx.session.teamId, ctx.user.id);
  revalidatePath('/board');
  revalidatePath('/log');
  return { done: true };
}
