import type { Recipe } from './content';
import { thisWeek, type ProgressById } from './library';

/** How far one picked recipe is: needs its kitchen check, is on the shopping list, or everything is at home. */
export type RecipeStage = 'check' | 'shop' | 'ready';

/** This week's recipes by how far each one is, each in the order they were picked. */
export type WeekPlan = Readonly<Record<RecipeStage, readonly Recipe[]>>;

/** Sorts this week's recipes by stage, so a new recipe never holds back one that's ready to cook. */
export function planWeek(recipes: readonly Recipe[], progress: ProgressById): WeekPlan {
  const picked = thisWeek(recipes, progress);
  const at = (stage: RecipeStage) =>
    picked.filter((recipe) => (progress.get(recipe.id)?.stage ?? 'check') === stage);
  return { check: at('check'), shop: at('shop'), ready: at('ready') };
}

/** The stage of a picked recipe; undefined when it isn't in this week. */
export function stageOf(plan: WeekPlan, recipeId: string): RecipeStage | undefined {
  const stages: readonly RecipeStage[] = ['check', 'shop', 'ready'];
  return stages.find((stage) => plan[stage].some((recipe) => recipe.id === recipeId));
}

/** The week's one stage before 22 Dec 2026 (old backups), as the stage of each picked recipe. */
export type LegacyWeekStage = 'picking' | 'shopping' | 'cooking';

const FROM_LEGACY: Readonly<Record<LegacyWeekStage, RecipeStage>> = {
  picking: 'check',
  shopping: 'shop',
  cooking: 'ready',
};

/** Turns the old stage of the whole week into a recipe's stage. */
export function stageFromLegacy(stage: LegacyWeekStage | undefined): RecipeStage {
  return stage === undefined ? 'check' : (FROM_LEGACY[stage] ?? 'check');
}
