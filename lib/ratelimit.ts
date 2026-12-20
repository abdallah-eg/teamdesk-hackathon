// A small fixed-window limiter held in process memory.
// One TeamDesk process serves one team's traffic, so a Map is enough; nothing
// here needs to survive a restart, and a restart only clears counters early.
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** Stop unbounded growth if someone sprays random keys at us. */
const MAX_KEYS = 20_000;

export type LimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

export function rateLimit(key: string, limit: number, windowMs: number): LimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) prune(now);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { allowed: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }
  return { allowed: true, remaining: limit - bucket.count, retryAfterMs: 0 };
}

/**
 * Make room for a new key. Expired buckets go first; if a flood of live keys
 * still fills the map, the half closest to expiry goes. Clearing the whole map
 * would hand an attacker a reset button for everyone's budget.
 */
function prune(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size < MAX_KEYS) return;
  const byExpiry = [...buckets.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
  for (let i = 0; i < Math.ceil(byExpiry.length / 2); i += 1) {
    buckets.delete(byExpiry[i]![0]);
  }
}

/** Clear a bucket, e.g. after a successful sign-in. */
export function resetLimit(key: string): void {
  buckets.delete(key);
}

export function windowMs(): number {
  return Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
}

export function secondsUntil(retryAfterMs: number): number {
  return Math.max(1, Math.ceil(retryAfterMs / 1000));
}

/** Writes one signed-in member may make inside a window. */
const WRITES_PER_USER = Number(process.env.RATE_LIMIT_WRITES_PER_USER ?? 60);

/**
 * Per-account write budget. Called by every mutating server action, so a
 * signed-in account cannot be used to hammer the database either.
 */
export function guardMutation(userId: string): { allowed: boolean; retryAfterMs: number } {
  const result = rateLimit(`write:user:${userId}`, WRITES_PER_USER, windowMs());
  return { allowed: result.allowed, retryAfterMs: result.retryAfterMs };
}
