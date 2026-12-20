#!/usr/bin/env node
/**
 * Production entry point.
 *
 * The rate limiter is only as good as the address it counts against, and a
 * request header is written by the caller. So the one place that knows the real
 * peer is this server: it drops whatever the client claimed and hands Next the
 * TCP address it actually saw, in a header a client cannot set.
 *
 * Run with `npm start` (or `node server.mjs`). PORT and HOST override the
 * defaults; TRUST_PROXY=1 means a reverse proxy sits in front and its
 * X-Forwarded-For is believed instead.
 */
import http from 'node:http';
import next from 'next';

const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOST || '0.0.0.0';
const trustProxy = process.env.TRUST_PROXY === '1';

const app = next({ dev: false, dir: process.cwd() });
const handle = app.getRequestHandler();

await app.prepare();

const server = http.createServer((req, res) => {
  const peer = req.socket.remoteAddress || 'unknown';

  // Never let the caller choose its own identity.
  delete req.headers['x-teamdesk-client-ip'];

  if (trustProxy) {
    // One trusted proxy in front: the last hop is the address it saw.
    const chain = String(req.headers['x-forwarded-for'] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    req.headers['x-forwarded-for'] = chain.length ? chain[chain.length - 1] : peer;
  } else {
    delete req.headers['x-forwarded-for'];
  }
  delete req.headers['x-real-ip'];

  req.headers['x-teamdesk-client-ip'] = peer;
  handle(req, res);
});

server.listen(port, hostname, () => {
  console.log(`TeamDesk listening on http://${hostname}:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
