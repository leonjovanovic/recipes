import type { Recipe, Step } from './content';
import {
  clockText,
  cookingSummary,
  currentStep,
  finishTime,
  planCooking,
  runningSteps,
  stepsByPhase,
  timeLeft,
  barLength,
  timerLength,
  upcomingSteps,
  type CookState,
  type StepState,
} from './cooking';

const MIN = 60_000;
const T0 = 1_000_000_000_000;

const STEPS: Step[] = [
  {
    title: 'Thaw prawns',
    how: [{ text: 'Thaw prawns' }],
    id: 'thaw',
    phase: 'prep',
    minutes: 15,
    handsOff: true,
    timer: true,
  },
  { title: 'Weigh pasta', how: [{ text: 'Weigh pasta' }], phase: 'prep' },
  {
    title: 'Boil water',
    how: [{ text: 'Boil water' }],
    id: 'boil',
    on: 'pot',
    minutes: 10,
    handsOff: true,
    timer: true,
  },
  { title: 'Dry prawns', how: [{ text: 'Dry prawns' }], after: { step: 'thaw' } },
  {
    title: 'Pasta in',
    how: [{ text: 'Pasta in' }],
    id: 'pasta',
    on: 'pot',
    minutes: 9,
    handsOff: true,
    timer: true,
    after: { step: 'boil' },
  },
  {
    title: 'Garlic',
    how: [{ text: 'Garlic' }],
    on: 'pan',
    minutes: 3,
    after: { step: 'pasta', left: 7 },
  },
  { title: 'Prawns', how: [{ text: 'Prawns' }], on: 'pan', minutes: 4 },
  { title: 'Drain', how: [{ text: 'Drain' }], on: 'pot', after: { step: 'pasta' } },
];

const recipe: Recipe = {
  id: 'gambas',
  title: 'Gambas',
  about: 'x',
  minutes: { total: 30, active: 20 },
  portions: 4,
  added: '2026-12-21',
  kitchenware: [],
  ingredients: [],
  steps: STEPS,
};

const state = (entries: [number, StepState][]): CookState => new Map(entries);
const plan = (s: CookState, now: number) => planCooking(recipe, s, now, false);
const text = (entry?: { step: Step }) => entry?.step.title;

/** Prep steps go to "Before you start", the rest is cooked in order. */
describe('stepsByPhase', () => {
  it('splits prep from cook steps', () => {
    expect(stepsByPhase(recipe)).toEqual({ ahead: [], prep: [0, 1], cook: [2, 3, 4, 5, 6, 7] });
  });
});

/** The screen must always show one clear thing to do, and what's running beside it. */
describe('planCooking', () => {
  it('starts with the first cook step', () => {
    expect(text(currentStep(plan(state([]), T0)))).toBe('Boil water');
  });

  it('moves on once a hands-off step is started, and shows its timer as running', () => {
    const p = plan(
      state([
        [0, { startedAt: T0 }],
        [2, { startedAt: T0 }],
      ]),
      T0 + MIN,
    );
    expect(runningSteps(p).map(text)).toEqual(['Boil water', 'Thaw prawns']);
    const now = currentStep(p);
    expect(text(now)).toBe('Dry prawns');
    expect(now?.status).toBe('waiting');
    expect(now?.start).toBe(T0 + 15 * MIN);
  });

  it('marks a hands-off timer as time up until Leon says it is ready', () => {
    const p = plan(state([[2, { startedAt: T0 }]]), T0 + 11 * MIN);
    expect(p.find((e) => e.index === 2)?.status).toBe('timeUp');
  });

  it('lets a step start when another has N minutes left (parallel work)', () => {
    const s = state([
      [0, { startedAt: T0, doneAt: T0 + 15 * MIN }],
      [2, { startedAt: T0, doneAt: T0 + 10 * MIN }],
      [3, { doneAt: T0 + 16 * MIN }],
      [4, { startedAt: T0 + 16 * MIN }],
    ]);
    const early = plan(s, T0 + 17 * MIN);
    expect(text(currentStep(early))).toBe('Garlic');
    expect(currentStep(early)?.status).toBe('waiting');
    expect(currentStep(early)?.start).toBe(T0 + 18 * MIN);
    expect(currentStep(plan(s, T0 + 18 * MIN))?.status).toBe('now');
  });

  it('lists what comes next and when the meal is ready', () => {
    const p = plan(state([]), T0);
    expect(upcomingSteps(p, 2).map(text)).toEqual(['Dry prawns', 'Pasta in']);
    expect(finishTime(p)).toBe(T0 + 15 * MIN + 1 * MIN + 9 * MIN + 1 * MIN);
  });

  it('a paused timer keeps its time left and pushes its end back', () => {
    const s = state([[2, { startedAt: T0, pausedAt: T0 + 4 * MIN }]]);
    const p = plan(s, T0 + 9 * MIN);
    const boil = p.find((e) => e.index === 2);
    expect(boil?.status).toBe('paused');
    expect(boil?.end).toBe(T0 + 15 * MIN);
    expect(timeLeft(STEPS[2], s.get(2), T0 + 9 * MIN)).toBe(6 * MIN);
  });

  it('"start anyway" makes a waiting step the one to do now', () => {
    const s = state([
      [2, { startedAt: T0 }],
      [3, { startedAt: T0 + MIN }],
    ]);
    expect(currentStep(plan(s, T0 + MIN))?.status).toBe('now');
  });

  /** +1 / −1 minute must move the time left, the end in the plan and the bar's full length together. */
  it('counts minutes added to a timer everywhere', () => {
    const s = state([[2, { startedAt: T0, addedMs: 2 * MIN }]]);
    const boil = plan(s, T0 + 4 * MIN).find((e) => e.index === 2);
    expect(timeLeft(STEPS[2], s.get(2), T0 + 4 * MIN)).toBe(8 * MIN);
    expect(boil?.end).toBe(T0 + 12 * MIN);
    expect(timerLength(STEPS[2], s.get(2))).toBe(12 * MIN);
  });

  /** 15 min with −1 ×10 must show ⅓ left, not a full bar; +5 makes 20 the new whole. */
  it('measures the bar against the longer of the original and the changed timer', () => {
    const fifteen: Step = { ...STEPS[2], minutes: 15 };
    expect(barLength(fifteen, { startedAt: T0, addedMs: -10 * MIN })).toBe(15 * MIN);
    expect(barLength(fifteen, { startedAt: T0, addedMs: 5 * MIN })).toBe(20 * MIN);
  });

  it('an optional timer only counts once Leon starts it', () => {
    const boil: Step = { ...STEPS[2], timer: true, timerOptional: true };
    expect(timeLeft(boil, { startedAt: T0 }, T0 + MIN)).toBeUndefined();
    expect(timeLeft(boil, { startedAt: T0, timerAt: T0 + MIN }, T0 + 2 * MIN)).toBe(9 * MIN);
  });

  it('is finished when every cook step is done', () => {
    const all = state(STEPS.map((_, index) => [index, { startedAt: T0, doneAt: T0 }]));
    expect(currentStep(plan(all, T0))).toBeUndefined();
  });
});

/** Timers read like a kitchen timer. */
describe('clockText', () => {
  it.each([
    [462_000, '7:42'],
    [59_100, '1:00'],
    [-5_000, '0:00'],
  ])('%d ms → %s', (ms, out) => {
    expect(clockText(ms)).toBe(out);
  });
});

describe('cookingSummary', () => {
  const recipe = { steps: STEPS } as unknown as Recipe;

  /** Risk: the card shows a long timer while the one about to end stays hidden. */
  it('watches the timer that ends first and counts the others', () => {
    const state: CookState = new Map([
      [0, { startedAt: T0 }],
      [2, { startedAt: T0 }],
    ]);
    const summary = cookingSummary(recipe, state, T0 + MIN);
    expect(summary.watched).toMatchObject({ title: 'Boil water', left: 9 * MIN, share: 0.9 });
    expect(summary.moreRunning).toBe(1);
  });

  /** Risk: a paused timer with little time left hides one that really runs out. */
  it('puts a running timer before a paused one', () => {
    const state: CookState = new Map([
      [0, { startedAt: T0 }],
      [2, { startedAt: T0, pausedAt: T0 + MIN }],
    ]);
    expect(cookingSummary(recipe, state, T0 + 2 * MIN).watched?.title).toBe('Thaw prawns');
  });

  /** Risk: "All steps done" never shows because a prep timer still runs. */
  it('is all done once every cook step is done, also while a prep timer runs', () => {
    const cooked = [2, 3, 4, 5, 6, 7].map((index): [number, StepState] => [index, { doneAt: T0 }]);
    const state: CookState = new Map([[0, { startedAt: T0 }], ...cooked]);
    const summary = cookingSummary(recipe, state, T0 + MIN);
    expect(summary.allDone).toBe(true);
    expect(summary.watched?.title).toBe('Thaw prawns');
  });
});

/** Leon starts cooking without starting the thaw timer. */
describe('a timed prep step never started', () => {
  const recipe = { steps: STEPS } as unknown as Recipe;
  const started = (s: CookState, now: number) => planCooking(recipe, s, now, true);

  /** Risk: "Dry the prawns" waits for a timer that isn't running, one minute later every minute. */
  it('is the first step to do once cooking has started, and only then', () => {
    expect(currentStep(started(new Map(), T0))?.step.title).toBe('Thaw prawns');
    expect(currentStep(planCooking(recipe, new Map(), T0, false))?.step.title).toBe('Boil water');
  });

  it('runs alongside the first cook step once its timer is started', () => {
    const s: CookState = new Map([[0, { startedAt: T0 }]]);
    expect(runningSteps(started(s, T0 + MIN)).map((e) => e.step.title)).toEqual(['Thaw prawns']);
    expect(currentStep(started(s, T0 + MIN))?.step.title).toBe('Boil water');
  });

  it('lets the steps after it start at once when it was already done', () => {
    const s: CookState = new Map([
      [0, { doneAt: T0 }],
      [2, { startedAt: T0 }],
    ]);
    const current = currentStep(started(s, T0 + MIN));
    expect(current?.step.title).toBe('Dry prawns');
    expect(current?.status).toBe('now');
  });
});
