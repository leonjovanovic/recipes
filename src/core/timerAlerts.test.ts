import type { Recipe, Step } from './content';
import { planCooking, type CookState, type StepState } from './cooking';
import { alertChanges, planTimerAlerts, timerAlertId, type TimerAlertPlan } from './timerAlerts';

const MIN = 60_000;
const T0 = 1_000_000_000_000;
const timerHow = (text: string) => [{ text, timer: true }];

const STEPS: Step[] = [
  {
    title: 'Boil water',
    how: timerHow('Boil'),
    id: 'boil',
    minutes: 10,
    handsOff: true,
    timer: true,
  },
  {
    title: 'Pasta in',
    how: timerHow('Pasta'),
    id: 'pasta',
    minutes: 9,
    handsOff: true,
    timer: true,
    ready: 'The pasta is cooked',
    after: { step: 'boil' },
  },
  { title: 'Fry prawns', how: timerHow('Fry'), minutes: 4, timer: true },
  { title: 'Turn the pan off', how: [{ text: 'Off' }] },
  { title: 'Drain the pasta', how: [{ text: 'Drain' }], after: { step: 'pasta' } },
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
const alertsAt = (s: CookState, now: number) =>
  planTimerAlerts(recipe, planCooking(recipe, s, now, false), s, now);
const BOIL_DONE: [number, StepState] = [0, { startedAt: T0, doneAt: T0 + 10 * MIN }];

/** The alert must ring when the timer ends and tell Leon the step that waits for it. */
describe('planTimerAlerts', () => {
  it('rings a hands-off timer at its end with its ready line and the step that waits for it', () => {
    const s = state([BOIL_DONE, [1, { startedAt: T0 + 10 * MIN }]]);
    expect(alertsAt(s, T0 + 12 * MIN).upcoming).toEqual([
      {
        id: timerAlertId('gambas', 1),
        recipeId: 'gambas',
        stepIndex: 1,
        at: T0 + 19 * MIN,
        title: 'The pasta is cooked',
        body: 'Now: Drain the pasta',
      },
    ]);
  });

  it('names the next step in order after a timer you stand next to, and says time is up without a ready line', () => {
    const s = state([[2, { startedAt: T0 }]]);
    const [alert] = alertsAt(s, T0 + MIN).upcoming.filter((a) => a.stepIndex === 2);
    expect(alert).toMatchObject({ title: "Time's up: Fry prawns", body: 'Now: Turn the pan off' });
  });

  it('does not ring a paused timer', () => {
    const s = state([[0, { startedAt: T0, pausedAt: T0 + 2 * MIN }]]);
    expect(alertsAt(s, T0 + 5 * MIN)).toEqual({ upcoming: [], ringing: [] });
  });

  it('counts a timer that ran out as ringing until it is ticked', () => {
    const s = state([[0, { startedAt: T0 }]]);
    expect(alertsAt(s, T0 + 11 * MIN)).toEqual({
      upcoming: [],
      ringing: [timerAlertId('gambas', 0)],
    });
  });
});

/** The phone's alerts must follow every pause, +1 minute, ✓ and stop, and leave other recipes alone. */
describe('alertChanges', () => {
  const pasta = { id: timerAlertId('gambas', 1), at: T0 + 19 * MIN };
  const wanted: TimerAlertPlan = {
    upcoming: [{ ...pasta, recipeId: 'gambas', stepIndex: 1, title: 'x', body: 'y' }],
    ringing: [timerAlertId('gambas', 0)],
  };

  it('keeps an alert that did not move and schedules nothing again', () => {
    expect(alertChanges('gambas', wanted, [pasta], [])).toMatchObject({ cancel: [], schedule: [] });
  });

  it('moves an alert after +1 minute', () => {
    const changes = alertChanges('gambas', wanted, [{ ...pasta, at: pasta.at - MIN }], []);
    expect(changes.cancel).toEqual([pasta.id]);
    expect(changes.schedule.map((alert) => alert.at)).toEqual([pasta.at]);
  });

  it('cancels alerts of this recipe that are no longer wanted, not those of another recipe', () => {
    const other = { id: timerAlertId('meatballs', 1), at: T0 };
    const gone = { id: timerAlertId('gambas', 2), at: T0 };
    const empty: TimerAlertPlan = { upcoming: [], ringing: [] };
    expect(alertChanges('gambas', empty, [other, gone], []).cancel).toEqual([gone.id]);
  });

  it('clears a shown alert once its timer is ticked, but keeps the one still ringing', () => {
    const shown = [{ id: timerAlertId('gambas', 0) }, { id: timerAlertId('gambas', 2) }];
    expect(alertChanges('gambas', wanted, [], shown).dismiss).toEqual([timerAlertId('gambas', 2)]);
  });
});
