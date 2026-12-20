import { NextResponse, type NextRequest } from 'next/server';
import { rateLimit, secondsUntil, windowMs } from './lib/ratelimit';

/**
 * Flood protection in front of every route.
 *
 * - every request counts against the caller's IP,
 * - POSTs count against a second, tighter IP budget,
 * - sign-in POSTs get their own budget, so a password spray costs more than a
 *   page view.
 *
 * The per-account budgets live where the account is known: the sign-in action
 * for attempts, and guardMutation() for authenticated writes.
 */

const ALL_PER_IP = Number(process.env.RATE_LIMIT_REQUESTS_PER_IP ?? 300);
const LOGIN_PER_IP = Number(process.env.RATE_LIMIT_LOGIN_PER_IP ?? 10);
const WRITE_PER_IP = Number(process.env.RATE_LIMIT_WRITES_PER_IP ?? 60);

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

function tooMany(retryAfterMs: number): NextResponse {
  const seconds = secondsUntil(retryAfterMs);
  return new NextResponse(JSON.stringify({ error: 'too many requests', retryAfter: seconds }), {
    status: 429,
    headers: {
      'content-type': 'application/json',
      'retry-after': String(seconds),
      'cache-control': 'no-store',
    },
  });
}

export function middleware(req: NextRequest): NextResponse {
  const ip = clientIp(req);
  const ms = windowMs();

  const all = rateLimit(`all:${ip}`, ALL_PER_IP, ms);
  if (!all.allowed) return tooMany(all.retryAfterMs);

  if (req.method === 'POST') {
    const isLogin = req.nextUrl.pathname === '/login';
    const write = rateLimit(`${isLogin ? 'login' : 'write'}:${ip}`, isLogin ? LOGIN_PER_IP : WRITE_PER_IP, ms);
    if (!write.allowed) return tooMany(write.retryAfterMs);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except Next's own static output.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
