import Link from 'next/link';
import { logoutAction } from '@/app/login/actions';
import type { Ctx } from '@/lib/auth';

export default function TopBar({ ctx }: { ctx: Ctx }) {
  return (
    <div className="topbar">
      <span className="brand">TeamDesk</span>
      <span className="muted small">{ctx.team.name}</span>
      <Link className="small" href="/board">Board</Link>
      <Link className="small" href="/log">Change log</Link>
      <span className="spacer" />
      <span className="who">
        {ctx.user.name} · {ctx.user.role}
      </span>
      <form action={logoutAction} className="inline-form">
        <button className="btn btn-small" type="submit">Sign out</button>
      </form>
    </div>
  );
}
