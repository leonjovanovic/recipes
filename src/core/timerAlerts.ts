import type { Recipe } from './content';
import { timeLeft, type CookState, type PlannedStep } from './cooking';

/** One timer alert: rings at `at` with two plain lines, what happened and what to do now. */
export type TimerAlert = {
  readonly id: string;
  readonly recipeId: string;
  readonly stepIndex: number;
  readonly at: number;
  readonly title: string;
  readonly body: string;
};

/** The alerts a recipe needs right now: timers still running, and ids of timers that ran out and wait for ✓. */
export type TimerAlertPlan = {
  readonly upcoming: readonly TimerAlert[];
  readonly ringing: readonly string[];
};

/** An alert the phone already has: scheduled for later, or shown in the notification list. */
export type KnownAlert = { readonly id: string; readonly at?: number };

/** What to change so the phone's alerts match the plan. */
export type AlertChanges = {
  readonly cancel: readonly string[];
  readonly schedule: readonly TimerAlert[];
  readonly dismiss: readonly string[];
};

const ID_PREFIX = 'timer|';
const NO_NEXT_STEP = 'Open Cookbook and tap ✓.';

/** The id of a step's timer alert. Starts with the recipe id, so one recipe's alerts can be found. */
export function timerAlertId(recipeId: string, stepIndex: number): string {
  return `${recipeAlertPrefix(recipeId)}${stepIndex}`;
}

/** Start of every alert id of one recipe. */
export function recipeAlertPrefix(recipeId: string): string {
  return `${ID_PREFIX}${recipeId}|`;
}

/** Works out which timer alerts a recipe needs, from its planned steps at `now`. */
export function planTimerAlerts(
  recipe: Recipe,
  planned: readonly PlannedStep[],
  state: CookState,
  now: number,
): TimerAlertPlan {
  const upcoming: TimerAlert[] = [];
  const ringing: string[] = [];
  for (const entry of planned) {
    if (entry.status === 'done' || entry.status === 'paused') continue;
    const left = timeLeft(entry.step, state.get(entry.index), now);
    if (left === undefined) continue;
    const id = timerAlertId(recipe.id, entry.index);
    if (left <= 0) ringing.push(id);
    else
      upcoming.push({
        ...alertText(entry, planned),
        id,
        recipeId: recipe.id,
        stepIndex: entry.index,
        at: now + left,
      });
  }
  return { upcoming, ringing };
}

/**
 * Compares the plan with the alerts the phone has for this recipe: cancels scheduled ones that
 * moved or ended, schedules new or moved ones, and clears shown ones whose timer is no longer up.
 */
export function alertChanges(
  recipeId: string,
  plan: TimerAlertPlan,
  scheduled: readonly KnownAlert[],
  shown: readonly KnownAlert[],
): AlertChanges {
  const prefix = recipeAlertPrefix(recipeId);
  const own = scheduled.filter((alert) => alert.id.startsWith(prefix));
  const wanted = new Map(plan.upcoming.map((alert) => [alert.id, alert]));
  const kept = new Set(
    own.filter((alert) => wanted.get(alert.id)?.at === alert.at).map((alert) => alert.id),
  );
  const ringing = new Set(plan.ringing);
  return {
    cancel: own.filter((alert) => !kept.has(alert.id)).map((alert) => alert.id),
    schedule: plan.upcoming.filter((alert) => !kept.has(alert.id)),
    dismiss: shown
      .filter((alert) => alert.id.startsWith(prefix) && !ringing.has(alert.id))
      .map((alert) => alert.id),
  };
}

function alertText(entry: PlannedStep, planned: readonly PlannedStep[]) {
  const next = nextStep(entry, planned);
  return {
    title: entry.step.ready ?? `Time's up: ${entry.step.title}`,
    body: next ? `Now: ${next.step.title}` : NO_NEXT_STEP,
  };
}

function nextStep(entry: PlannedStep, planned: readonly PlannedStep[]): PlannedStep | undefined {
  const id = entry.step.id;
  const waiting = id
    ? planned.find((other) => other.step.after?.step === id && other.status !== 'done')
    : undefined;
  if (waiting || entry.step.handsOff) return waiting;
  return planned.find((other) => other.index > entry.index && other.status !== 'done');
}
