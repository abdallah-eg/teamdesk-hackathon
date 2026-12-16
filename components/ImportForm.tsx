'use client';

import { useActionState } from 'react';
import { importProblemsAction, type ImportState } from '@/app/actions/import';

export default function ImportForm() {
  const [state, action, pending] = useActionState<ImportState | null, FormData>(importProblemsAction, null);
  return (
    <form action={action} className="stack">
      <textarea
        name="list"
        rows={5}
        placeholder={'A Two Sum\nB Grid paths\nC Segment tree'}
        required
      />
      <div>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? 'Importing...' : 'Import problems'}
        </button>
      </div>
      {state?.error ? <p className="error">{state.error}</p> : null}
      {typeof state?.added === 'number' ? (
        <p className="muted small">
          Added {state.added} problem{state.added === 1 ? '' : 's'}
          {state.skipped ? `, skipped ${state.skipped} already on the board` : ''}.
        </p>
      ) : null}
    </form>
  );
}
