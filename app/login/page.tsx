import { redirect } from 'next/navigation';
import LoginForm from '@/components/LoginForm';
import { copy } from '@/lib/copy';
import { readSession } from '@/lib/session';

export default async function LoginPage() {
  const session = await readSession();
  if (session) redirect('/board');

  return (
    <div className="shell">
      <div className="login-wrap">
        <h1>{copy.login.title}</h1>
        <p className="muted small" style={{ marginTop: 0 }}>{copy.login.subtitle}</p>
        <div className="panel">
          <LoginForm />
        </div>
        <div className="hint" style={{ marginTop: 14 }}>
          {copy.login.hintTitle} <strong>Smart coders</strong>: <code>abdallah</code> / <code>1234</code> ({copy.login.hintLeader}),{' '}
          <code>eman</code> / <code>2345</code>, <code>adel</code> / <code>3456</code>.
          <br />
          Second team <strong>Night Owls</strong>: <code>sara</code> / <code>1111</code>. Her board holds none of
          your problems: each session only ever reads its own team&apos;s rows.
        </div>
      </div>
    </div>
  );
}
