import type { Recipe, Step } from '@/core/content';
import { clockText, timeLeft, type CookState, type PlannedStep } from '@/core/cooking';
import { timeOfDay } from '@/ui/timeText';

const HEAT_WORDS: readonly [number, string][] = [
  [3, 'low'],
  [5, 'medium'],
  [7, 'medium-high'],
  [9, 'high'],
];

/** "Heat 5 (medium)", "Burner off", or nothing. */
export function heatText(step: Step): string | undefined {
  if (step.heat === undefined) return undefined;
  if (step.heat === 0) return 'Burner off';
  const word =
    HEAT_WORDS.find(([max]) => step.heat !== undefined && step.heat <= max)?.[1] ?? 'high';
  return `Heat ${step.heat} (${word})`;
}

/** The pan, pot or tool a step uses, by its name in the recipe. */
export function toolName(step: Step, recipe: Recipe): string | undefined {
  return recipe.kitchenware.find((item) => item.id === step.on)?.name;
}

/** Why the current step has to wait, in words, with the time it may start. */
export function waitText(entry: PlannedStep, planned: readonly PlannedStep[]): string {
  const after = entry.step.after;
  const target = planned.find((other) => other.step.id === after?.step)?.step.title.toLowerCase();
  const at = `at about ${timeOfDay(entry.start)}`;
  if (!after || !target) return `Start this ${at}.`;
  if (after.left !== undefined)
    return `Start this when "${target}" has ${after.left} minutes left, ${at}.`;
  return `Start this when "${target}" is done, ${at}.`;
}

/** The chip text for a step's status in the All steps panel. */
export function statusChipText(entry: PlannedStep, state: CookState, now: number): string {
  const left = timeLeft(entry.step, state.get(entry.index), now);
  switch (entry.status) {
    case 'done':
      return `✓ Done at ${timeOfDay(entry.end)}`;
    case 'running':
      return left === undefined ? 'Running, no timer' : `Timer: ${clockText(left)} left`;
    case 'paused':
      return `Paused: ${clockText(left ?? 0)} left`;
    case 'timeUp':
      return left === undefined ? 'Running, no timer' : 'Timer is up';
    case 'now':
      return 'Do this now';
    case 'waiting':
    case 'later':
      return `At about ${timeOfDay(entry.start)}`;
    case 'prep':
      return 'Before you start';
  }
}
