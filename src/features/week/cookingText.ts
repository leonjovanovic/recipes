import { clockText, type WatchedStep } from '@/core/cooking';

import type { CookingNow } from './useCookingNow';

/** The countdown of the watched step: "12:40", "Ready!" when it's over, "" without a timer. */
export function watchedClock(watched: WatchedStep): string {
  if (watched.left === undefined) return '';
  return watched.left <= 0 ? 'Ready!' : clockText(watched.left);
}

/** The watched step's name, and whether it's paused. */
export function watchedLabel(watched: WatchedStep): string {
  return watched.paused ? `Paused · ${watched.title}` : watched.title;
}

/** What Leon has to do: the step now, the next one while waiting, or rate the dish. */
export function todoText(cooking: CookingNow): { lead: string; text: string } {
  if (cooking.finished) return { lead: '', text: 'How was it?' };
  if (cooking.allDone) return { lead: '', text: 'All steps done' };
  if (!cooking.current) return { lead: '', text: 'Waiting for the timers' };
  const lead = cooking.current.status === 'waiting' ? 'Next: ' : 'Now: ';
  return { lead, text: cooking.current.step.title };
}
