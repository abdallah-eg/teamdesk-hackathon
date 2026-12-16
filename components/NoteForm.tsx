'use client';

import { useActionState } from 'react';
import { addNoteAction } from '@/app/actions/board';

export default function NoteForm({ problemId }: { problemId: string }) {
  const [state, action, pending] = useActionState(addNoteAction, null);
  return (
    <form action={action} className="stack" style={{ marginTop: 10 }}>
      <input type="hidden" name="problemId" value={problemId} />
      <textarea name="body" rows={3} placeholder="What did you learn, try, or rule out?" required />
      <div>
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? 'Saving...' : 'Add note'}
        </button>
      </div>
      {state?.error ? <p className="error">{state.error}</p> : null}
    </form>
  );
}
