/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ContentError, parseProduct, parseRecipe } from './parseContent';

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
    ['a step using a pan not in kitchenware', { ...valid, steps: [{ text: 'Fry', on: 'wok' }] }],
    ['a hands-off step without minutes', { ...valid, steps: [{ text: 'Boil', handsOff: true }] }],
    [
      'a step waiting for a step that comes later',
      {
        ...valid,
        steps: [
          { text: 'Drain', after: { step: 'boil' } },
          { text: 'Boil', id: 'boil', minutes: 9 },
        ],
      },
    ],
    [
      'two steps with the same id',
      {
        ...valid,
        steps: [
          { text: 'A', id: 'x' },
          { text: 'B', id: 'x' },
        ],
      },
    ],
    [
      'waiting for more minutes left than the step takes',
      {
        ...valid,
        steps: [
          { text: 'Boil', id: 'b', minutes: 5 },
          { text: 'Pan', after: { step: 'b', left: 7 } },
        ],
      },
    ],
  ])('rejects %s', (_, json) => {
    expect(() => parseRecipe(json)).toThrow(ContentError);
  });
});
