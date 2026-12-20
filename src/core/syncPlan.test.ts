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
