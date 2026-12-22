import type { Recipe } from './content';
import type { RecipeProgress } from './library';
import { recipeTimeline } from './recipeTimeline';
import { planWeek, stageFromLegacy, stageOf, type RecipeStage } from './week';

const recipe = (id: string) => ({ id, title: id }) as unknown as Recipe;
const at = (stage: RecipeStage | undefined, day: number): RecipeProgress => ({
  verdict: 'to-try',
  pickedAt: `2026-12-0${day}`,
  stage,
});
const ids = (recipes: readonly Recipe[]) => recipes.map((item) => item.id);
const ALL = ['gambas', 'hake', 'meatballs', 'pesto'].map(recipe);

/** The bug this replaces: one new recipe sent the ready ones back to the kitchen check. */
describe('planWeek', () => {
  it('keeps ready recipes ready when a new one is added', () => {
    const plan = planWeek(
      ALL,
      new Map([
        ['gambas', at('ready', 1)],
        ['hake', at('ready', 2)],
        ['meatballs', at('check', 3)],
      ]),
    );
    expect(ids(plan.ready)).toEqual(['gambas', 'hake']);
    expect(ids(plan.check)).toEqual(['meatballs']);
    expect(plan.shop).toEqual([]);
  });

  it('knows the stage of a picked recipe, and none for the others', () => {
    const plan = planWeek(ALL, new Map([['hake', at('shop', 1)]]));
    expect(stageOf(plan, 'hake')).toBe('shop');
    expect(stageOf(plan, 'pesto')).toBeUndefined();
  });

  it('reads the old stage of the whole week', () => {
    expect(stageFromLegacy('cooking')).toBe('ready');
    expect(stageFromLegacy(undefined)).toBe('check');
  });
});

/** Risk: a step opens too early, or a finished one can't be changed any more. */
describe('recipeTimeline', () => {
  it('keeps later steps closed during the kitchen check', () => {
    const { check, shop, cook } = recipeTimeline('check', { step: 'check', word: '1 of 9' }, 5);
    expect(check).toMatchObject({ state: 'now', word: '1 of 9' });
    expect(shop).toMatchObject({ word: 'Later', open: false });
    expect(cook.open).toBe(false);
  });

  it('opens the list again after going back to the kitchen check', () => {
    const { shop, cook } = recipeTimeline('shop', { step: 'check', word: '9 of 9' }, 5);
    expect(shop).toMatchObject({ state: 'later', word: '5 to buy', open: true });
    expect(cook.open).toBe(false);
  });

  it('lets a ready recipe change its shopping', () => {
    const { check, shop, cook } = recipeTimeline('ready', { step: 'cook', word: 'Now' }, 0);
    expect(check).toMatchObject({ state: 'done', open: true });
    expect(shop).toMatchObject({ state: 'done', word: 'Change', open: true });
    expect(cook.state).toBe('now');
  });
});
