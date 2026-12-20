import { setLocaleAction } from '@/app/actions/locale';
import { copyFor, type Locale } from '@/lib/copy';

/**
 * English | عربي, in the header of every page. The current language is the
 * one marked, and the whole page is re-rendered on the server in the chosen
 * one, including its direction.
 */
export default function LocaleToggle({ locale, next }: { locale: Locale; next: string }) {
  const copy = copyFor(locale);
  const option = (value: Locale, text: string) => {
    const active = value === locale;
    return (
      <button
        type="submit"
        name="locale"
        value={value}
        lang={value}
        className={active ? 'lang-option is-on' : 'lang-option'}
        aria-pressed={active}
      >
        {text}
      </button>
    );
  };

  return (
    <form action={setLocaleAction} className="lang" role="group" aria-label={copy.lang.label}>
      <input type="hidden" name="next" value={next} />
      {option('en', copy.lang.en)}
      {option('ar', copy.lang.ar)}
    </form>
  );
}
