import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import LocaleToggle from '@/components/LocaleToggle';
import { copyFor } from '@/lib/copy';
import { readLocale } from '@/lib/locale';
import { readSession } from '@/lib/session';

export default async function LoginPage() {
  const session = await readSession();
  if (session) redirect('/board');

  const locale = await readLocale();
  const copy = copyFor(locale);

  return (
    <>
      <div className="topbar">
        <span className="brand">{copy.app.name}</span>
        <span className="spacer" />
        <LocaleToggle locale={locale} next="/login" />
      </div>
      <div className="shell">
        <div className="login-wrap">
          <h1>{copy.login.title}</h1>
          <p className="muted small" style={{ marginTop: 0 }}>{copy.login.subtitle}</p>
          <div className="panel">
            <LoginForm locale={locale} />
          </div>
          <div className="hint" style={{ marginTop: 14 }}>
            <p style={{ margin: '0 0 6px' }}>
              {copy.login.hintTitle} <strong className="ltr">Smart coders</strong>:
            </p>
            <p style={{ margin: '0 0 6px' }}>
              <span className="ltr"><code>abdallah</code> / <code>1234</code></span> ({copy.login.hintLeader}) ·{' '}
              <span className="ltr"><code>eman</code> / <code>2345</code></span> ·{' '}
              <span className="ltr"><code>adel</code> / <code>3456</code></span>
            </p>
            <p style={{ margin: 0 }}>
              {copy.login.secondTeamLabel} <strong className="ltr">{copy.login.secondTeamName}</strong>:{' '}
              <span className="ltr"><code>sara</code> / <code>1111</code></span>. {copy.login.isolation}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
