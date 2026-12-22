import { contentKindOf, planSync } from './syncPlan';

const file = (path: string, sha: string) => ({ path, sha });

/** Sync must fetch only new or changed files and drop files deleted on GitHub. */
describe('planSync', () => {
  it('downloads new and changed files, removes deleted ones, skips unchanged ones', () => {
    const remote = [file('a.json', '1'), file('b.json', '2-new'), file('c.json', '3')];
    const local = [file('a.json', '1'), file('b.json', '2-old'), file('gone.json', '9')];
    expect(planSync(remote, local)).toEqual({
      download: [file('b.json', '2-new'), file('c.json', '3')],
      remove: ['gone.json'],
    });
  });

  /** Risk: a push while Leon cooks replaces the recipe, and its steps and timers are lost. */
  it('leaves held files alone, changed or deleted', () => {
    const remote = [file('cooking.json', 'new'), file('other.json', 'new')];
    const local = [file('cooking.json', 'old'), file('cooking-deleted.json', '1')];
    const held = new Set(['cooking.json', 'cooking-deleted.json']);
    expect(planSync(remote, local, held)).toEqual({
      download: [file('other.json', 'new')],
      remove: [],
    });
  });
});

/** Only JSON files directly in the two content folders are content. */
describe('contentKindOf', () => {
  it.each([
    ['content/recipes/pasta.json', 'recipe'],
    ['content/products/mercadona-ajo.json', 'product'],
    ['content/store-gems.md', undefined],
    ['content/recipes/old/pasta.json', undefined],
    ['docs/recipes/pasta.json', undefined],
  ])('%s → %s', (path, kind) => {
    expect(contentKindOf(path)).toBe(kind);
  });
});
