'use server';

import { redirect } from 'next/navigation';
import { db, type UserRow } from '@/lib/db';
import { verifyPin } from '@/lib/pin';
import { setSessionCookie, clearSessionCookie } from '@/lib/session';
import { loginSchema } from '@/lib/validation';
import { rateLimit, resetLimit, secondsUntil, windowMs } from '@/lib/ratelimit';

/** Attempts allowed per handle inside one window, whatever the IP. */
const LOGIN_PER_ACCOUNT = Number(process.env.RATE_LIMIT_LOGIN_PER_ACCOUNT ?? 5);

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState | null, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    handle: formData.get('handle') ?? '',
    pin: formData.get('pin') ?? '',
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'check the form' };
  }

  // Per-account budget: one handle cannot be guessed at from many IPs.
  const accountKey = `login:account:${parsed.data.handle.toLowerCase()}`;
  const account = rateLimit(accountKey, LOGIN_PER_ACCOUNT, windowMs());
  if (!account.allowed) {
    return { error: `Too many attempts for this account. Try again in ${secondsUntil(account.retryAfterMs)}s.` };
  }

  const user = db()
    .prepare('SELECT * FROM users WHERE handle = ?')
    .get(parsed.data.handle.toLowerCase()) as UserRow | undefined;

  // Same message either way: the form does not reveal which handles exist.
  if (!user || !verifyPin(parsed.data.pin, user.pin_hash)) {
    return { error: 'That handle and PIN do not match.' };
  }

  resetLimit(accountKey);
  await setSessionCookie(user.id, user.team_id);
  redirect('/board');
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect('/login');
}
