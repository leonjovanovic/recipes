/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ContentError, parseProduct, parseRecipe, recheckSaved } from './parseContent';

const CONTENT_DIR = join(__dirname, '..', '..', 'content');

function readFolder(folder: string): { name: string; json: unknown }[] {
  const dir = join(CONTENT_DIR, folder);
  return readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => ({ name, json: JSON.parse(readFileSync(join(dir, name), 'utf8')) }));
}

/** Every file Claude wrote into content/ must pass the same check the app runs on Sync. */
describe('content files in the repo', () => {
  it.each(readFolder('recipes'))('recipe $name is valid', ({ json }) => {
    expect(() => parseRecipe(json)).not.toThrow();
  });
  it.each(readFolder('products'))('product $name is valid', ({ json }) => {
    expect(() => parseProduct(json)).not.toThrow();
  });

  it('every ingredient points to a product that exists', () => {
    const productIds = new Set(readFolder('products').map(({ json }) => parseProduct(json).id));
    const missing = readFolder('recipes').flatMap(({ json }) =>
      parseRecipe(json)
        .ingredients.flatMap((ingredient) => (ingredient.product ? [ingredient.product] : []))
        .filter((id) => !productIds.has(id)),
    );
    expect(missing).toEqual([]);
  });
});

/** A broken file is rejected with a reason instead of reaching the app. */
describe('parseRecipe', () => {
  const valid = readFolder('recipes')[0].json as Record<string, unknown>;

  it.each([
    ['an unknown format', { ...valid, format: 2 }],
    ['a missing title', { ...valid, title: undefined }],
    [
      'an ingredient with neither product nor name',
      { ...valid, ingredients: [{ amount: 1, unit: 'g' }] },
    ],
    [
      'a step using a pan not in kitchenware',
      { ...valid, steps: [{ title: 'Fry', how: ['Fry'], on: 'wok' }] },
    ],
    [
      'a hands-off step without minutes',
      { ...valid, steps: [{ title: 'Boil', how: ['Boil'], handsOff: true }] },
    ],
    [
      'a step waiting for a step that comes later',
      {
        ...valid,
        steps: [
          { title: 'Drain', how: ['Drain'], after: { step: 'boil' } },
          { title: 'Boil', how: ['Boil'], id: 'boil', minutes: 9 },
        ],
      },
    ],
    ['a step without actions', { ...valid, steps: [{ title: 'Boil', how: [] }] }],
    [
      'a timer step without an action that has the timer button',
      { ...valid, steps: [{ title: 'Boil', how: ['Boil'], minutes: 9, timer: true }] },
    ],
    [
      'a "ready" line on a step without a timer',
      { ...valid, steps: [{ title: 'Boil', how: ['Boil'], ready: 'The water boils' }] },
    ],
    [
      'two steps with the same id',
      {
        ...valid,
        steps: [
          { title: 'A', how: ['A'], id: 'x' },
          { title: 'B', how: ['B'], id: 'x' },
        ],
      },
    ],
    [
      'waiting for more minutes left than the step takes',
      {
        ...valid,
        steps: [
          { title: 'Boil', how: ['Boil'], id: 'b', minutes: 5 },
          { title: 'Pan', how: ['Pan'], after: { step: 'b', left: 7 } },
        ],
      },
    ],
    [
      'pack minutes pointing to a step without a timer',
      {
        ...valid,
        steps: [
          {
            title: 'Weigh',
            how: ['Weigh'],
            packMinutes: { step: 'nope', product: 'mercadona-spaghetti-1kg', minus: 1 },
          },
        ],
      },
    ],
  ])('rejects %s', (_, json) => {
    expect(() => parseRecipe(json)).toThrow(ContentError);
  });
});

/** Recipes saved on the phone under older rules must not reach the screens (they crashed the recipe page). */
describe('recheckSaved', () => {
  it('drops a recipe saved before steps had a title and actions', () => {
    const valid = readFolder('recipes')[0].json as Record<string, unknown>;
    const old = { ...valid, steps: [{ text: 'Boil the water.' }] };
    expect(recheckSaved('recipe', old)).toBeUndefined();
    expect(recheckSaved('recipe', valid)?.title).toBe(valid.title);
  });
});
