'use server';

import { redirect } from 'next/navigation';
import { db, type UserRow } from '@/lib/db';
import { hashPin, verifyPin } from '@/lib/pin';
import { setSessionCookie, clearSessionCookie } from '@/lib/session';
import { copyFor } from '@/lib/copy';
import { readLocale } from '@/lib/locale';
import { loginSchema } from '@/lib/validation';
import { rateLimit, resetLimit, secondsUntil, windowMs } from '@/lib/ratelimit';

/** Attempts allowed per handle inside one window, whatever the IP. */
const LOGIN_PER_ACCOUNT = Number(process.env.RATE_LIMIT_LOGIN_PER_ACCOUNT ?? 5);

export type LoginState = { error?: string };

/**
 * A throwaway hash, so a sign-in for a handle that does not exist costs the
 * same scrypt work as one that does. Without it the response time answers
 * "does this handle exist?" before the PIN is even considered.
 */
const NO_SUCH_USER_HASH = hashPin('no-such-user-placeholder');

export async function loginAction(_prev: LoginState | null, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    handle: formData.get('handle') ?? '',
    pin: formData.get('pin') ?? '',
  });
  const copy = copyFor(await readLocale());
  if (!parsed.success) {
    return { error: copy.errors.loginBadForm };
  }

  // Per-account budget: one handle cannot be guessed at from many IPs.
  const accountKey = `login:account:${parsed.data.handle.toLowerCase()}`;
  const account = rateLimit(accountKey, LOGIN_PER_ACCOUNT, windowMs());
  if (!account.allowed) {
    return { error: copy.errors.loginTooMany(secondsUntil(account.retryAfterMs)) };
  }

  const user = db()
    .prepare('SELECT * FROM users WHERE handle = ?')
    .get(parsed.data.handle.toLowerCase()) as UserRow | undefined;

  // Same work and same message either way: neither the words nor the timing of
  // the reply say which handles exist.
  const pinMatches = verifyPin(parsed.data.pin, user?.pin_hash ?? NO_SUCH_USER_HASH);
  if (!user || !pinMatches) {
    return { error: copy.errors.loginMismatch };
  }

  resetLimit(accountKey);
  await setSessionCookie(user.id, user.team_id);
  redirect('/board');
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect('/login');
}
