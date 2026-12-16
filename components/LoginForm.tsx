'use client';

import { useActionState } from 'react';
import { loginAction, type LoginState } from '@/app/login/actions';
import { copy } from '@/lib/copy';

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState | null, FormData>(loginAction, null);
  return (
    <form action={action} className="stack">
      <label className="stack" style={{ gap: 4 }}>
        <span className="muted small">{copy.login.handle}</span>
        <input name="handle" autoComplete="username" placeholder="abdallah" required />
      </label>
      <label className="stack" style={{ gap: 4 }}>
        <span className="muted small">{copy.login.pin}</span>
        <input name="pin" type="password" inputMode="numeric" autoComplete="current-password" placeholder="4 to 8 digits" required />
      </label>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? copy.login.pending : copy.login.submit}
      </button>
      {state?.error ? <p className="error">{state.error}</p> : null}
    </form>
  );
}
