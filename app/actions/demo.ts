'use server';

import { revalidatePath } from 'next/cache';
import { requireCtx } from '@/lib/auth';
import { resetDemoBoard } from '@/lib/demo';
import { guardMutation, secondsUntil } from '@/lib/ratelimit';

export type ResetState = { error?: string; done?: boolean };

export async function resetDemoAction(_prev: ResetState | null): Promise<ResetState> {
  const ctx = await requireCtx();
  const budget = guardMutation(ctx.user.id);
  if (!budget.allowed) {
    return { error: `Too many changes at once. Try again in ${secondsUntil(budget.retryAfterMs)}s.` };
  }
  if (ctx.user.role !== 'leader') return { error: 'only the team leader can reset the demo board' };
  resetDemoBoard(ctx.session.teamId, ctx.user.id);
  revalidatePath('/board');
  revalidatePath('/log');
  return { done: true };
}
