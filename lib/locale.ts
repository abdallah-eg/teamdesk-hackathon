import { cookies } from 'next/headers';
import { isLocale, type Locale } from './copy';

/**
 * The interface language, as a cookie the reader owns.
 *
 * It is deliberately separate from the session cookie: it is a display
 * preference, it is not signed, and nothing about who may read which team's
 * rows depends on it. A stale or tampered value only ever picks a language.
 */
export const LOCALE_COOKIE = 'td_lang';
export const LOCALE_MAX_AGE = 60 * 60 * 24 * 365;

export async function readLocale(): Promise<Locale> {
  const jar = await cookies();
  const value = jar.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : 'en';
}

/**
 * Where a language switch may send the reader back to. Only a path on this
 * site: a protocol-relative or absolute URL would turn the toggle into an open
 * redirect.
 */
export function safeNextPath(raw: string): string {
  const value = (raw ?? '').trim();
  if (!value.startsWith('/') || value.startsWith('//')) return '/board';
  if (value.includes('\\') || value.includes('\n') || value.includes('\r')) return '/board';
  return value;
}
