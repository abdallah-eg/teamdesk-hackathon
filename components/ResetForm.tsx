'use client';

import { useActionState } from 'react';
import { resetDemoAction, type ResetState } from '@/app/actions/demo';
import { copy } from '@/lib/copy';

export default function ResetForm() {
  const [state, action, pending] = useActionState<ResetState | null>(resetDemoAction, null);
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
