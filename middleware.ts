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

/**
 * The address a request is counted against.
 *
 * `x-teamdesk-client-ip` is written by server.mjs from the TCP peer, and that
 * server deletes any copy the caller sent, so it cannot be forged. A caller
 * that sets x-forwarded-for itself is ignored: believing it would let one
 * attacker mint a fresh identity per request and walk through every budget.
 *
 * TRUST_PROXY=1 is for a deployment behind a reverse proxy, and then the last
 * hop of x-forwarded-for is the address the proxy saw.
 */
function clientIp(req: NextRequest): string {
  const fromServer = req.headers.get('x-teamdesk-client-ip');
  if (fromServer) return fromServer.trim();

  if (process.env.TRUST_PROXY === '1') {
    const chain = (req.headers.get('x-forwarded-for') ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (chain.length) return chain[chain.length - 1]!;
  }

  // No trustworthy address (only possible when Next is started without
  // server.mjs): share one bucket, so a flood still meets a ceiling.
  return 'untrusted';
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
  // Every request, static files included: a flood of cached assets still costs
  // the one CPU this box has, so it counts against the same per-IP ceiling.
  matcher: ['/((?!_next/image|favicon.ico).*)'],
};
