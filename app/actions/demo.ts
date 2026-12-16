'use server';

import { revalidatePath } from 'next/cache';
import { requireCtx } from '@/lib/auth';
import { resetDemoBoard } from '@/lib/demo';

export type ResetState = { error?: string; done?: boolean };

export async function resetDemoAction(_prev: ResetState | null): Promise<ResetState> {
  const ctx = await requireCtx();
  if (ctx.user.role !== 'leader') return { error: 'only the team leader can reset the demo board' };
  resetDemoBoard(ctx.session.teamId, ctx.user.id);
  revalidatePath('/board');
  revalidatePath('/log');
  return { done: true };
}
