/** Time of day on the phone's clock, e.g. "19:40". */
export function timeOfDay(ms: number): string {
  const date = new Date(ms);
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** "in ~3 min", "now" for a time from now. */
export function inMinutes(ms: number, now: number): string {
  const minutes = Math.round((ms - now) / 60_000);
  return minutes <= 0 ? 'now' : `in ~${minutes} min`;
}
