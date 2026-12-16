import Link from 'next/link';
import { logoutAction } from '@/app/login/actions';
import type { Ctx } from '@/lib/auth';
import { copy } from '@/lib/copy';

export default function TopBar({ ctx }: { ctx: Ctx }) {
  return (
    <div className="topbar">
      <span className="brand">{copy.app.name}</span>
      <span className="muted small">{ctx.team.name}</span>
      <Link className="small" href="/board">{copy.nav.board}</Link>
      <Link className="small" href="/log">{copy.nav.log}</Link>
      <span className="spacer" />
      <span className="who">
        {ctx.user.name} · {ctx.user.role}
      </span>
      <form action={logoutAction} className="inline-form">
        <button className="btn btn-small" type="submit">{copy.nav.signOut}</button>
      </form>
    </div>
  );
}
