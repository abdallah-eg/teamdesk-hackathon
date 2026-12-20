'use client';

import { useActionState } from 'react';
import { resetDemoAction, type ResetState } from '@/app/actions/demo';
import { copyFor, type Locale } from '@/lib/copy';

export default function ResetForm({ locale }: { locale: Locale }) {
  const copy = copyFor(locale);
  const [state, action, pending] = useActionState<ResetState | null, FormData>(resetDemoAction, null);
  return (
    <form action={action} className="stack">
      <div>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? copy.board.resetPending : copy.board.resetSubmit}
        </button>
      </div>
      {state?.error ? <p className="error">{state.error}</p> : null}
      {state?.done ? <p className="muted small">{copy.board.resetDone}</p> : null}
    </form>
  );
}
