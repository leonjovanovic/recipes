const DAY_MS = 86_400_000;
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** Heading over the things from the last shopping: "You bought these on Saturday" (phone's own calendar days). */
export function boughtText(boughtAt: string | undefined, nowMs: number): string {
  if (boughtAt === undefined) return 'You bought these before';
  const then = new Date(boughtAt);
  const days = Math.round((startOfDay(new Date(nowMs)) - startOfDay(then)) / DAY_MS);
  if (days <= 0) return 'You bought these today';
  if (days === 1) return 'You bought these yesterday';
  if (days < 7) return `You bought these on ${WEEKDAYS[then.getDay()]}`;
  return `You bought these ${days} days ago`;
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}
