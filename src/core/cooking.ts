import type { Recipe, Step } from './content';

const MINUTE_MS = 60_000;

/** Minutes a step takes when the recipe doesn't say. */
export const DEFAULT_STEP_MINUTES = 1;

/** The lane of a step without a pan or tool: Leon's own hands. */
export const HANDS_LANE = 'you';

/** What Leon did with one step: when he started it, paused its timer, and when it was done. */
export type StepState = {
  readonly startedAt?: number;
  /** When an optional timer was started (a required timer starts with the step). */
  readonly timerAt?: number;
  readonly pausedAt?: number;
  readonly doneAt?: number;
  /** Time added (+1 minute) or taken off (−1 minute) the timer, in ms. */
  readonly addedMs?: number;
};

/** Step index → its state. Indexes are positions in `recipe.steps`. */
export type CookState = ReadonlyMap<number, StepState>;

/**
 * Where a step is now. "timeUp": a hands-off timer has run out and waits for Leon to say it's ready.
 * "now": the step to do now. "waiting": the next step, but it may not start yet. "later": after that.
 * "prep": a hands-off prep step not started yet (it belongs to "Before you start"). "paused": a
 * hands-off timer Leon paused.
 */
export type StepStatus =
  'done' | 'running' | 'paused' | 'timeUp' | 'now' | 'waiting' | 'later' | 'prep';

/** A step placed on the clock: real times where Leon already acted, estimates for the rest. */
export type PlannedStep = {
  readonly index: number;
  readonly step: Step;
  readonly lane: string;
  readonly start: number;
  readonly end: number;
  readonly status: StepStatus;
};

/** Step indexes by phase, in recipe order. */
export function stepsByPhase(recipe: Recipe): { ahead: number[]; prep: number[]; cook: number[] } {
  const phases = { ahead: [] as number[], prep: [] as number[], cook: [] as number[] };
  recipe.steps.forEach((step, index) => phases[step.phase ?? 'cook'].push(index));
  return phases;
}

/** Timed prep steps (like thawing) that Leon neither started nor ticked. */
export function unstartedTimedPrep(recipe: Recipe, state: CookState): number[] {
  return stepsByPhase(recipe).prep.filter((index) => {
    const own = state.get(index);
    return recipe.steps[index].handsOff && !own?.startedAt && !own?.doneAt;
  });
}

/**
 * Puts every timed prep step and every cook step on the clock. Cook steps go in recipe order: each
 * starts when the one before has been started (hands-off) or done, and when its `after` allows.
 * Once cooking has `started`, a timed prep step Leon never started comes first as a step to do:
 * otherwise the steps after it would wait for a timer that isn't running.
 */
export function planCooking(
  recipe: Recipe,
  state: CookState,
  now: number,
  started: boolean,
): PlannedStep[] {
  const byId = new Map<string, PlannedStep>();
  const planned: PlannedStep[] = [];
  const add = (entry: PlannedStep) => {
    planned.push(entry);
    if (entry.step.id) byId.set(entry.step.id, entry);
  };
  const { prep, cook } = stepsByPhase(recipe);
  const missed = started ? unstartedTimedPrep(recipe, state) : [];
  for (const index of prep) {
    if (missed.includes(index)) continue;
    const step = recipe.steps[index];
    if (step.handsOff) add(placeHandsOffPrep(index, step, state.get(index), now));
  }
  let released = now;
  let nowFound = false;
  for (const index of [...missed, ...cook]) {
    const step = recipe.steps[index];
    const own = state.get(index) ?? {};
    const earliest = Math.max(released, afterTime(step, byId), now);
    const start = own.startedAt ?? own.doneAt ?? earliest;
    const end = endOf(step, own, start, now);
    const status = statusOf(step, own, end, now, nowFound, earliest);
    if (status === 'now' || status === 'waiting') nowFound = true;
    add({ index, step, lane: step.on ?? HANDS_LANE, start, end, status });
    released = step.handsOff ? start : end;
  }
  return planned;
}

/** When the meal is ready, by the plan. */
export function finishTime(planned: readonly PlannedStep[]): number {
  return planned.reduce((latest, entry) => Math.max(latest, entry.end), 0);
}

/** The step to do now (or waiting to be allowed), undefined when every cook step is done. */
export function currentStep(planned: readonly PlannedStep[]): PlannedStep | undefined {
  return planned.find((entry) => entry.status === 'now' || entry.status === 'waiting');
}

/** Hands-off timers that are running, paused or have run out, soonest first. */
export function runningSteps(planned: readonly PlannedStep[]): PlannedStep[] {
  return planned.filter((entry) => RUNNING.includes(entry.status)).sort((a, b) => a.end - b.end);
}

/** Everything running alongside: hands-off steps, and the step to do now when its own timer runs. */
export function activeSteps(planned: readonly PlannedStep[], state: CookState): PlannedStep[] {
  const current = currentStep(planned);
  const ownTimer =
    current &&
    !current.step.handsOff &&
    timerBase(current.step, state.get(current.index)) !== undefined;
  return ownTimer ? [...runningSteps(planned), current] : runningSteps(planned);
}

/** The running step to keep an eye on, for the "Cooking now" card and bar. */
export type WatchedStep = {
  readonly title: string;
  /** Time left on its timer in ms; undefined when it runs without a timer. */
  readonly left?: number;
  /** Share of the timer that is left (0–1). */
  readonly share: number;
  readonly paused: boolean;
};

/** What the recipe being cooked is doing: the timer that ends first (or a step without one), how many more run, and the step to do. */
export type CookingSummary = {
  readonly watched?: WatchedStep;
  readonly moreRunning: number;
  readonly current?: PlannedStep;
  readonly allDone: boolean;
};

/** Sums up a recipe being cooked in a few lines. A running timer comes before a paused one and before a step without a timer. */
export function cookingSummary(recipe: Recipe, state: CookState, now: number): CookingSummary {
  const planned = planCooking(recipe, state, now, true);
  const running = activeSteps(planned, state)
    .map((entry) => watchedStep(entry, state.get(entry.index), now))
    .sort((a, b) => urgency(a) - urgency(b));
  return {
    watched: running[0],
    moreRunning: Math.max(0, running.length - 1),
    current: currentStep(planned),
    allDone: allStepsDone(recipe, state),
  };
}

/** True when every cook step is done and no timed prep step was skipped by accident. */
export function allStepsDone(recipe: Recipe, state: CookState): boolean {
  return (
    unstartedTimedPrep(recipe, state).length === 0 &&
    stepsByPhase(recipe).cook.every((index) => state.get(index)?.doneAt !== undefined)
  );
}

function watchedStep(entry: PlannedStep, own: StepState | undefined, now: number): WatchedStep {
  const left = timeLeft(entry.step, own, now);
  const share = left === undefined ? 1 : left / barLength(entry.step, own);
  return { title: entry.step.title, left, share, paused: own?.pausedAt !== undefined };
}

function urgency({ left, paused }: WatchedStep): number {
  if (left === undefined) return Number.MAX_VALUE;
  return paused ? Number.MAX_SAFE_INTEGER : left;
}

const RUNNING: readonly StepStatus[] = ['running', 'paused', 'timeUp'];

/** Time left on a started timer, counting a pause; undefined when no timer runs (not started, or optional and not used). */
export function timeLeft(step: Step, own: StepState | undefined, now: number): number | undefined {
  const base = timerBase(step, own);
  if (base === undefined || own === undefined) return undefined;
  const clock = own.pausedAt ?? now;
  return base + timerLength(step, own) - clock;
}

/**
 * What the draining bar measures against: the timer's original length, or its current length when
 * +1 minute made it longer. −1 minute never shrinks it, so the bar shows how much is really done.
 */
export function barLength(step: Step, own: StepState | undefined): number {
  return Math.max(minutesOf(step) * MINUTE_MS, timerLength(step, own));
}

/** The timer's whole length in ms: the step's minutes plus what +1 / −1 minute changed. */
export function timerLength(step: Step, own: StepState | undefined): number {
  return minutesOf(step) * MINUTE_MS + (own?.addedMs ?? 0);
}

/** Which time the step's timer counts from: the optional timer's start, or the step's start. */
export function timerBase(step: Step, own: StepState | undefined): number | undefined {
  if (!step.timer) return undefined;
  return step.timerOptional ? own?.timerAt : own?.startedAt;
}

/** The next few cook steps after the current one, with their estimated start. */
export function upcomingSteps(planned: readonly PlannedStep[], count: number): PlannedStep[] {
  return planned.filter((entry) => entry.status === 'later').slice(0, count);
}

/** Steps grouped by lane (pan, pot, oven, hands), lanes in order of first use. */
export function lanes(planned: readonly PlannedStep[]): { lane: string; steps: PlannedStep[] }[] {
  const byLane = new Map<string, PlannedStep[]>();
  for (const entry of planned) byLane.set(entry.lane, [...(byLane.get(entry.lane) ?? []), entry]);
  return [...byLane].map(([lane, steps]) => ({ lane, steps }));
}

/** Minutes and seconds left, e.g. "7:42"; "0:00" once it's over. */
export function clockText(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function placeHandsOffPrep(
  index: number,
  step: Step,
  own: StepState | undefined,
  now: number,
): PlannedStep {
  const start = own?.startedAt ?? now;
  const end = endOf(step, own ?? {}, start, now);
  const status: StepStatus =
    own?.startedAt === undefined && own?.doneAt === undefined
      ? 'prep'
      : timerStatus(own ?? {}, end, now);
  return { index, step, lane: step.on ?? HANDS_LANE, start, end, status };
}

function timerStatus(own: StepState, end: number, now: number): StepStatus {
  if (own.doneAt !== undefined) return 'done';
  if (own.pausedAt !== undefined) return 'paused';
  return end <= now ? 'timeUp' : 'running';
}

function afterTime(step: Step, byId: ReadonlyMap<string, PlannedStep>): number {
  if (!step.after) return 0;
  const target = byId.get(step.after.step);
  if (!target) return 0;
  if (step.after.left === undefined) return target.end;
  if (target.status === 'done') return target.end;
  return target.end - step.after.left * MINUTE_MS;
}

function endOf(step: Step, own: StepState, start: number, now: number): number {
  if (own.doneAt !== undefined) return own.doneAt;
  const pause = own.pausedAt !== undefined ? now - own.pausedAt : 0;
  const planned = start + timerLength(step, own) + pause;
  if (step.handsOff) return planned;
  return own.startedAt !== undefined ? Math.max(planned, now) : planned;
}

function statusOf(
  step: Step,
  own: StepState,
  end: number,
  now: number,
  nowFound: boolean,
  earliest: number,
): StepStatus {
  if (own.doneAt !== undefined) return 'done';
  if (step.handsOff && own.startedAt !== undefined) return timerStatus(own, end, now);
  if (nowFound) return 'later';
  if (own.startedAt !== undefined) return 'now';
  return earliest <= now ? 'now' : 'waiting';
}

function minutesOf(step: Step): number {
  return step.minutes ?? DEFAULT_STEP_MINUTES;
}
