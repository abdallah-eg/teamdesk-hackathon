import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'td_session';
const MAX_AGE_SECONDS = 60 * 60 * 12;

let devSecret: string | null = null;

function secret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set to at least 16 characters in production');
  }
  if (!devSecret) devSecret = randomBytes(32).toString('hex');
  return devSecret;
}

export type Session = { userId: string; teamId: string; exp: number };

function sign(body: string): string {
  return createHmac('sha256', secret()).update(body).digest('base64url');
}

export function encodeSession(session: Session): string {
  const body = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  return `${body}.${sign(body)}`;
}

export function decodeSession(raw: string): Session | null {
  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [body, signature] = parts;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Session;
    if (typeof parsed.userId !== 'string' || typeof parsed.teamId !== 'string') return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, teamId: string): Promise<void> {
  const exp = Date.now() + MAX_AGE_SECONDS * 1000;
  const jar = await cookies();
  jar.set(SESSION_COOKIE, encodeSession({ userId, teamId, exp }), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
    secure: process.env.TEAMDESK_SECURE_COOKIE === '1',
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function readSession(): Promise<Session | null> {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  return decodeSession(raw);
}
