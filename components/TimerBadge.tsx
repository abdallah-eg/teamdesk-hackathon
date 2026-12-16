'use client';

import { useEffect, useState } from 'react';

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export default function TimerBadge({
  startedAt,
  elapsedMs,
}: {
  startedAt: number | null;
  elapsedMs: number;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!startedAt) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  // The server is the clock: a running timer is elapsed + (now - startedAt),
  // and the value rendered before hydration is exactly what the server sent.
  const shown = elapsedMs + (startedAt ? Math.max(0, (now ?? startedAt) - startedAt) : 0);
  return <span className="timer">{format(shown)}</span>;
}
