'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { isLocale } from '@/lib/copy';
import { LOCALE_COOKIE, LOCALE_MAX_AGE, safeNextPath } from '@/lib/locale';

/**
 * The header toggle. A plain form post, so the switch works with the keyboard
 * and before any JavaScript has loaded; it only ever writes the language.
 */
export async function setLocaleAction(formData: FormData): Promise<void> {
  const value = formData.get('locale');
  const next = safeNextPath(String(formData.get('next') ?? ''));

  if (isLocale(value)) {
    const jar = await cookies();
    jar.set(LOCALE_COOKIE, value, {
      path: '/',
      sameSite: 'lax',
      maxAge: LOCALE_MAX_AGE,
    });
  }

  redirect(next);
}
