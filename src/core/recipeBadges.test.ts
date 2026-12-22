import type { Recipe } from './content';
import { recipeBadges } from './recipeBadges';

const lettersOf = (...titles: string[]) => {
  const recipes = titles.map((title, index) => ({ id: String(index), title }) as unknown as Recipe);
  return [...recipeBadges(recipes).values()].map((badge) => badge.letters);
};

/** Two recipes with the same letters would make every row of the kitchen check ambiguous. */
describe('recipeBadges', () => {
  it.each([
    [
      ['Gambas al ajillo', 'Hake tray'],
      ['G', 'H'],
    ],
    [
      ['Gambas al ajillo', 'Garlic chicken', 'Hake tray'],
      ['GA', 'GC', 'H'],
    ],
    [
      ['Garlic chicken', 'Greek curry'],
      ['G1', 'G2'],
    ],
  ])('%j → %j', (titles, letters) => {
    expect(lettersOf(...titles)).toEqual(letters);
  });
});
