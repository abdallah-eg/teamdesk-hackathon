'use server';

import { redirect } from 'next/navigation';
import { db, type UserRow } from '@/lib/db';
import { verifyPin } from '@/lib/pin';
import { setSessionCookie, clearSessionCookie } from '@/lib/session';
import { loginSchema } from '@/lib/validation';

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState | null, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    handle: formData.get('handle') ?? '',
    pin: formData.get('pin') ?? '',
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'check the form' };
  }

  const user = db()
    .prepare('SELECT * FROM users WHERE handle = ?')
    .get(parsed.data.handle.toLowerCase()) as UserRow | undefined;

  // Same message either way: the form does not reveal which handles exist.
  if (!user || !verifyPin(parsed.data.pin, user.pin_hash)) {
    return { error: 'That handle and PIN do not match.' };
  }

  await setSessionCookie(user.id, user.team_id);
  redirect('/board');
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect('/login');
}
