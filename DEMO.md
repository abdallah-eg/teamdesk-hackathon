# The three-minute demo

For the judging session. Everything below runs on the live link, or on his own machine with no server at all:

```bash
npm install     # once
npm run demo    # fresh demo data, production build, http://localhost:3000
```

`npm run demo` reseeds the demo board on every run, so every take starts from the same board. The reset
panel on the board page does the same thing mid-recording.

**0:00 — the problem.** During a contest a team of three is tracking ten problems at once: who is on what,
what has been tried, which solution is waiting to be checked, and how long a problem has been burning.
It lives in chat, and chat scrolls away.

**0:30 — sign in.** `abdallah` / `1234`. The board opens on the team's contest.

**0:45 — the board is the state of the contest.** Five columns: To do, Working, Stuck, Review, Solved.
Every card carries the problem letter, its timer, who is on it, and how many notes it has.

**1:15 — import the contest.** Open *Import a contest problem list*, paste

```
A Two Sum
B Grid paths
C Segment tree
D Shortest path
```

and the whole board appears at once. Re-pasting is safe: labels already there are skipped.

**1:45 — the flow a team actually uses.** On B, press **Pick up**: it moves to Working. Press **Next** when
the solution is written: it moves to Review, the step teams lose problems on. Press **Mark solved** after
checking the samples.

**2:15 — the timer is on the server.** Start a timer, reload the page: the number carries on from where it
was. It is stored as elapsed time plus a start stamp on the row, so a closed tab cannot inflate it.

**2:30 — notes with a name on them.** Open a problem, write what you tried. The note keeps the author and the
time, and the change log under it records every state change, assignment and timer start for that problem.

**2:40 — reset it.** *Reset the demo board* puts the five demo problems back exactly as seeded, so the next
person you show starts from the same place. Only the team leader sees it work.

**2:50 — isolation.** Sign out and sign in as `sara` / `1111`: a different team, a different board. Every
row carries its team and every query filters on the session's team, so the two boards cannot see each other.

**Close.** One board per team, server-side timer, notes with authors, and a full change log. The next step is
a contest import from Codeforces and a leader view of who has been quiet for too long.
