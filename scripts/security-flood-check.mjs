#!/usr/bin/env node
/**
 * Flood check: proves the per-IP budgets cannot be dodged with a header.
 *
 *   RATE_LIMIT_WINDOW_MS=5000 npm start            # short window, in one shell
 *   node scripts/security-flood-check.mjs http://127.0.0.1:3000 --wait
 *
 * Before the fix this failed: a caller that rotated X-Forwarded-For got a
 * fresh budget per request and never saw a 429. After it, the tenth sign-in
 * POST inside a window is the last one, header or no header.
 */
const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith('http')) || 'http://127.0.0.1:3000';
const wait = args.includes('--wait');

const LIMIT = Number(process.env.RATE_LIMIT_LOGIN_PER_IP ?? 10);
const ATTEMPTS = LIMIT + 4;
const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);

const failures = [];
function check(name, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(name);
}

async function loginForm(headers = {}) {
  const res = await fetch(`${base}/login`, { headers });
  const html = await res.text();
  const fields = {};
  const re = /<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?\/>/g;
  let m;
  while ((m = re.exec(html))) fields[m[1]] = (m[2] || '').replace(/&quot;/g, '"');
  return fields;
}

async function post(handle, pin, headers = {}) {
  const fields = await loginForm(headers);
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  body.append('handle', handle);
  body.append('pin', pin);
  const res = await fetch(`${base}/login`, { method: 'POST', body, redirect: 'manual', headers });
  return res.status;
}

async function burst(label, headerFor) {
  const statuses = [];
  for (let i = 0; i < ATTEMPTS; i += 1) {
    statuses.push(await post(`flood${label}${i}`, '0000', headerFor(i)));
  }
  return statuses;
}

const rotating = await burst('rot', (i) => ({ 'x-forwarded-for': `10.${i}.${i}.${i}` }));
const blocked = rotating.filter((s) => s === 429).length;
check(
  `rotating X-Forwarded-For: exactly ${LIMIT} of ${ATTEMPTS} sign-in POSTs get through`,
  blocked === ATTEMPTS - LIMIT,
  `429s=${blocked} (${rotating.join(',')})`,
);

const fixed = await burst('fix', () => ({ 'x-forwarded-for': '10.99.99.99' }));
const blocked2 = fixed.filter((s) => s === 429).length;
check(
  `a fixed X-Forwarded-For buys no extra budget`,
  blocked2 >= ATTEMPTS - LIMIT,
  `429s=${blocked2} (${fixed.join(',')})`,
);

const page = await fetch(`${base}/login`, { headers: { 'x-forwarded-for': '10.123.123.123' } });
check('the login page is still served after the bursts', page.status === 200, `status=${page.status}`);

if (wait) {
  const sleep = Math.min(WINDOW_MS, 30_000) + 500;
  console.log(`\nwaiting ${sleep}ms for the window to roll over...`);
  await new Promise((r) => setTimeout(r, sleep));
  const ok = await post('abdallah', '1234', { 'x-forwarded-for': '10.123.123.123' });
  check('a real sign-in works once the window rolls over', ok === 303, `status=${ok}`);
}

console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
