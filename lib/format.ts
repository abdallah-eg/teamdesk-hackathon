import type { Locale } from './copy';

/**
 * One date format for the whole interface.
 *
 * The date is assembled from parts rather than taken as one localised string:
 * Arabic's numeric day/month/year pattern renders with bidi marks that read as
 * "20 2026/12/20" on a right-to-left line. Month names are unambiguous, and
 * Latin digits keep a timestamp in the same number system as the timers beside
 * it.
 */
const arabicDate = new Intl.DateTimeFormat('ar-EG', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  numberingSystem: 'latn',
  calendar: 'gregory',
});
const arabicTime = new Intl.DateTimeFormat('ar-EG', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  numberingSystem: 'latn',
});
const englishDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const englishTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

export function formatDateTime(ms: number, locale: Locale): string {
  const at = new Date(ms);
  if (locale === 'ar') {
    return `${arabicDate.format(at)}، ${arabicTime.format(at)}`;
  }
  return `${englishDate.format(at)}, ${englishTime.format(at)}`;
}
