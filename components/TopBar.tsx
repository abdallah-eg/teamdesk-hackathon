import Link from 'next/link';
import { logoutAction } from '@/app/login/actions';
import type { Ctx } from '@/lib/auth';
import { copyFor, type Locale } from '@/lib/copy';
import LocaleToggle from './LocaleToggle';

export default function TopBar({ ctx, locale, path }: { ctx: Ctx; locale: Locale; path: string }) {
  const copy = copyFor(locale);
  return (
    <div className="topbar">
      <span className="brand">{copy.app.name}</span>
      <span className="muted small">{ctx.team.name}</span>
      <Link className="small" href="/board">{copy.nav.board}</Link>
      <Link className="small" href="/log">{copy.nav.log}</Link>
      <span className="spacer" />
      <span className="who">
        {ctx.user.name} · {ctx.user.role === 'leader' ? copy.roles.leader : copy.roles.member}
      </span>
      <LocaleToggle locale={locale} next={path} />
      <form action={logoutAction} className="inline-form">
        <button className="btn btn-small" type="submit">{copy.nav.signOut}</button>
      </form>
    </div>
  );
}
