import type { Recipe } from './content';
import { amountText, filterCounts, filterRecipes, thisWeek, type ProgressById } from './library';

function recipe(id: string): Recipe {
  return {
    id,
    title: id,
    about: 'x',
    minutes: { total: 30, active: 10 },
    portions: 4,
    added: '2026-12-20',
    kitchenware: [],
    ingredients: [],
    steps: [{ title: 'Cook', how: [{ text: 'Cook' }] }],
  };
}

const recipes = ['a', 'b', 'c', 'd'].map(recipe);
const progress: ProgressById = new Map([
  ['b', { verdict: 'favourite', pickedAt: '2026-12-21T10:00:00Z' }],
  ['c', { verdict: 'not-again' }],
  ['d', { verdict: 'everyday', pickedAt: '2026-12-21T09:00:00Z' }],
]);
const ids = (list: Recipe[]) => list.map((item) => item.id);

/** "Not again" recipes stay out of the normal list but are still reachable. */
describe('filterRecipes', () => {
  it.each([
    ['all', ['a', 'b', 'd']],
    ['to-try', ['a']],
    ['favourite', ['b']],
    ['not-again', ['c']],
  ] as const)('%s shows %j', (filter, expected) => {
    expect(ids(filterRecipes(recipes, progress, filter))).toEqual(expected);
  });

  it('counts match what each filter shows', () => {
    expect(filterCounts(recipes, progress)).toEqual({
      all: 3,
      'to-try': 1,
      favourite: 1,
      everyday: 1,
      'not-again': 1,
    });
  });
});

/** This week keeps the order recipes were picked in, so the box doesn't jump around. */
describe('thisWeek', () => {
  it('lists picked recipes in pick order', () => {
    expect(ids(thisWeek(recipes, progress))).toEqual(['d', 'b']);
  });
});

/** Amounts read like the recipe skill wrote them. */
describe('amountText', () => {
  it.each([
    [{ amount: 500, unit: 'g' }, '500 g'],
    [{ amount: 1, unit: 'piece' }, '1 piece'],
    [{ amount: 2, unit: 'piece' }, '2 pieces'],
    [{ amount: 840, unit: 'g', text: '2 packs' }, '2 packs'],
  ] as const)('%j → %s', (ingredient, text) => {
    expect(amountText({ name: 'x', ...ingredient })).toBe(text);
  });
});
