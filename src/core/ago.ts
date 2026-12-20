const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Short "how long ago" text, e.g. "just now", "5 min ago", "3 h ago", "2 days ago". */
export function formatAgo(nowMs: number, thenMs: number): string {
  const diff = Math.max(0, nowMs - thenMs);
  if (diff < MINUTE_MS) return 'just now';
  if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)} min ago`;
  if (diff < DAY_MS) return `${Math.floor(diff / HOUR_MS)} h ago`;
  const days = Math.floor(diff / DAY_MS);
  return days === 1 ? '1 day ago' : `${days} days ago`;
}
