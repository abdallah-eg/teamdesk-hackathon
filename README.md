# TeamDesk

A shared board for one contest team, built during the Judge Hackathon 2026 (team **Smart coders**, BATU ICPC).

During a 5-hour contest a team juggles ten problems at once: who is on what, what has been tried, which
solution is waiting to be checked, and how long a problem has been burning. Chat scrolls away. TeamDesk keeps
that state in one place, and every change is written down.

![The board](docs/board.png)

## What it does

- **Five problem states** — `To do`, `Working`, `Stuck`, `Review`, `Solved`, one column each.
- **Assignment** — a problem belongs to one member of the team, or to nobody.
- **Notes** — each note keeps its author and the time it was written.
- **Server-side timer** — start/pause per problem. The elapsed time is computed and stored on the server
  (`timer_started_at` + accumulated `elapsed_ms`), so closing the tab or reloading never loses or inflates it.
- **Change log** — every create, state change, assignment, timer start/pause and note is recorded with actor,
  problem and timestamp.
- **Live board** — the page re-renders itself every few seconds, so a teammate's change shows up without a reload.
- **Team isolation** — every row carries `team_id`, and every query filters on the team held in the session, so
  one team can never read or write another team's board.

## Stack

Next.js 15 (App Router, Server Actions), SQLite through `better-sqlite3` on Node 22, `zod` on every action input,
a signed HttpOnly cookie session (HMAC-SHA256, 12 hours).

A single problem, with its notes, controls and change log:

![One problem](docs/problem-detail.png)

## Run it

```bash
npm install
npm run demo              # demo data + production build + http://localhost:3000
```

Or step by step:

```bash
npm install
cp .env.example .env      # set SESSION_SECRET
npm run seed              # demo team + a second team
npm run build && npm start   # server.mjs: it fixes the client address for the rate limiter
```

Open http://localhost:3000 and sign in with `abdallah` / `1234`.

Demo logins: `abdallah`/`1234` (leader), `eman`/`2345`, `adel`/`3456` — team **Smart coders**.
`sara`/`1111` is a different team with its own board.

## Environment

| Variable | Meaning |
| --- | --- |
| `TEAMDESK_DB` | Path to the SQLite file (default `./data/teamdesk.db`) |
| `SESSION_SECRET` | HMAC key for the session cookie. Required in production, 16+ characters. |
| `TEAMDESK_SECURE_COOKIE` | `1` when served over HTTPS, so the cookie is marked `Secure`. |
| `TRUST_PROXY` | `1` only when a reverse proxy sits in front and sets `X-Forwarded-For`; then its last hop is the client address the rate limiter counts. Leave unset when the app is reached directly. |

## Layout

```
app/
  actions/board.ts        server actions: create, state, assign, timer, notes
  login/                  sign-in page and auth actions
  board/page.tsx          the five-column board
  board/[problemId]/      one problem: notes, controls, its change log
  log/page.tsx            the team change log
lib/
  schema.sql              tables, indexes, state check constraint
  db.ts                   one SQLite handle per process
  auth.ts                 session + database re-check -> the only source of team scope
  session.ts              signed HttpOnly cookie
  validation.ts           zod schemas for every input
scripts/seed.mjs          demo data
deploy/                   deploy script and systemd unit for the team VPS
DEMO.md                   the three-minute walkthrough for the judges
```
