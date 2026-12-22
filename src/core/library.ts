import type { AmountUnit, Ingredient, Recipe } from './content';
import type { RecipeStage } from './week';

/** Leon's verdict on a recipe. New recipes are "to-try" until he cooks them and says how it was. */
export type Verdict = 'to-try' | 'favourite' | 'everyday' | 'not-again';

/** What a note is about: the verdict given after cooking, stopping halfway, or a note added on the recipe page. */
export type NoteKind = Verdict | 'stopped' | 'note';

/** One of Leon's notes on a recipe. */
export type RecipeNote = {
  readonly id: number;
  readonly kind: NoteKind;
  readonly text: string;
  readonly createdAt: string;
};

/** Filter tabs of the recipe list. "not-again" is reached through its own link, not a tab. */
export type LibraryFilter = 'all' | Verdict;

/** What the phone knows about one recipe beyond its content. */
export type RecipeProgress = {
  readonly verdict: Verdict;
  readonly pickedAt?: string;
  /** How far a picked recipe is; undefined counts as "needs its kitchen check". */
  readonly stage?: RecipeStage;
};

/** Recipe ids mapped to their progress. A missing id means "to-try", not picked. */
export type ProgressById = ReadonlyMap<string, RecipeProgress>;

const DEFAULT_PROGRESS: RecipeProgress = { verdict: 'to-try' };

/** Display order of the filter tabs. */
export const FILTER_TABS: readonly LibraryFilter[] = ['all', 'to-try', 'favourite', 'everyday'];

/** The progress of a recipe, with the default for one never touched. */
export function progressOf(progress: ProgressById, recipeId: string): RecipeProgress {
  return progress.get(recipeId) ?? DEFAULT_PROGRESS;
}

/** Recipes picked for this week, in the order they were picked. */
export function thisWeek(recipes: readonly Recipe[], progress: ProgressById): Recipe[] {
  return recipes
    .filter((recipe) => progressOf(progress, recipe.id).pickedAt !== undefined)
    .sort((a, b) => (pickedAt(progress, a) < pickedAt(progress, b) ? -1 : 1));
}

/** Recipes shown under a filter. "All" leaves out "not again". */
export function filterRecipes(
  recipes: readonly Recipe[],
  progress: ProgressById,
  filter: LibraryFilter,
): Recipe[] {
  return recipes.filter((recipe) => {
    const verdict = progressOf(progress, recipe.id).verdict;
    return filter === 'all' ? verdict !== 'not-again' : verdict === filter;
  });
}

/** How many recipes each filter shows. */
export function filterCounts(
  recipes: readonly Recipe[],
  progress: ProgressById,
): Record<LibraryFilter, number> {
  const counts: Record<LibraryFilter, number> = {
    all: 0,
    'to-try': 0,
    favourite: 0,
    everyday: 0,
    'not-again': 0,
  };
  for (const recipe of recipes) {
    const verdict = progressOf(progress, recipe.id).verdict;
    counts[verdict] += 1;
    if (verdict !== 'not-again') counts.all += 1;
  }
  return counts;
}

const UNIT_TEXT: Readonly<Record<Exclude<AmountUnit, 'piece'>, string>> = {
  g: 'g',
  ml: 'ml',
  tbsp: 'tbsp',
  tsp: 'tsp',
  pinch: 'pinch',
};

/** How much of an ingredient, e.g. "500 g", "2 tbsp", "1 piece", or the recipe's own words ("2 packs"). */
export function amountText(ingredient: Ingredient): string {
  if (ingredient.text) return ingredient.text;
  if (ingredient.unit === 'piece')
    return `${ingredient.amount} ${ingredient.amount === 1 ? 'piece' : 'pieces'}`;
  return `${ingredient.amount} ${UNIT_TEXT[ingredient.unit]}`;
}

function pickedAt(progress: ProgressById, recipe: Recipe): string {
  return progressOf(progress, recipe.id).pickedAt ?? '';
}
