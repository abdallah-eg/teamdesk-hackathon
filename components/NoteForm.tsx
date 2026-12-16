'use client';

import { useActionState } from 'react';
import { addNoteAction } from '@/app/actions/board';
import { copy } from '@/lib/copy';

export default function NoteForm({ problemId }: { problemId: string }) {
  const [state, action, pending] = useActionState(addNoteAction, null);
  return (
    <form action={action} className="stack" style={{ marginTop: 10 }}>
      <input type="hidden" name="problemId" value={problemId} />
      <textarea name="body" rows={3} placeholder={copy.problem.notePlaceholder} required />
      <div>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? copy.problem.addNotePending : copy.problem.addNote}
        </button>
      </div>
      {state?.error ? <p className="error">{state.error}</p> : null}
    </form>
  );
}
