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

/** Every recipe sorted by Leon's verdict, in the order they came. */
export function recipesByVerdict(
  recipes: readonly Recipe[],
  progress: ProgressById,
): Readonly<Record<Verdict, readonly Recipe[]>> {
  const at = (verdict: Verdict) =>
    recipes.filter((recipe) => progressOf(progress, recipe.id).verdict === verdict);
  return {
    'to-try': at('to-try'),
    favourite: at('favourite'),
    everyday: at('everyday'),
    'not-again': at('not-again'),
  };
}

/** The whole time and how much of it Leon works himself: "45 min · 30 your work". */
export function minutesText({ minutes: { total, active } }: Recipe): string {
  return active < total ? `${total} min · ${active} your work` : `${total} min`;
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
