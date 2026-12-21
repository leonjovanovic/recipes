import type { Recipe, Step } from './content';
import { packMinutesOf, timerMinutesFor, withPackMinutes } from './packMinutes';

const PACK = { step: 'pasta', product: 'spaghetti', minus: 1 };
const WEIGH: Step = { title: 'Weigh the pasta', how: [{ text: 'Weigh it.' }], packMinutes: PACK };
const COOK: Step = {
  id: 'pasta',
  title: 'Put the pasta in',
  how: [{ text: 'Cook it.', timer: true }],
  minutes: 9,
  timer: true,
};

function recipe(steps: Step[]): Recipe {
  return {
    id: 'r',
    title: 'R',
    about: '',
    minutes: { total: 30, active: 10 },
    portions: 4,
    added: '2026-12-21',
    kitchenware: [],
    ingredients: [{ product: 'spaghetti', amount: 400, unit: 'g' }],
    steps,
  };
}

describe('pack minutes', () => {
  /** Without a saved value the stepper must start at what the recipe assumes the pack says. */
  it('starts at the recipe timer plus the difference', () => {
    expect(packMinutesOf(recipe([WEIGH, COOK]), PACK, {})).toBe(10);
    expect(packMinutesOf(recipe([WEIGH, COOK]), PACK, { spaghetti: 12 })).toBe(12);
  });

  /** The pasta timer must follow the pack: 12 on the bag → an 11-minute timer, never below 1. */
  it('sets the timer step from the saved pack minutes', () => {
    const steps = withPackMinutes(recipe([WEIGH, COOK]), { spaghetti: 12 }).steps;
    expect(steps[1].minutes).toBe(11);
    expect(timerMinutesFor(PACK, 1)).toBe(1);
  });

  /** Nothing saved must keep the very same recipe, so nothing else moves. */
  it('leaves the recipe as it is when nothing was set', () => {
    const plain = recipe([WEIGH, COOK]);
    expect(withPackMinutes(plain, { other: 5 })).toBe(plain);
  });
});
