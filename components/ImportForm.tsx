'use client';

import { useActionState } from 'react';
import { importProblemsAction, type ImportState } from '@/app/actions/import';
import { copyFor, type Locale } from '@/lib/copy';

export default function ImportForm({ locale }: { locale: Locale }) {
  const copy = copyFor(locale);
  const [state, action, pending] = useActionState<ImportState | null, FormData>(importProblemsAction, null);
  return (
    <form action={action} className="stack">
      <textarea name="list" rows={5} placeholder={copy.board.importPlaceholder} required />
      <div>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? copy.board.importPending : copy.board.importSubmit}
        </button>
      </div>
      {state?.error ? <p className="error">{state.error}</p> : null}
      {typeof state?.added === 'number' ? (
        <p className="muted small">{copy.board.importAdded(state.added, state.skipped ?? 0)}</p>
      ) : null}
    </form>
  );
}
