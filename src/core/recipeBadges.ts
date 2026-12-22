import type { Recipe } from './content';

/** The short sign of a recipe where several are mixed: one or two letters, and its place in the colour list. */
export type RecipeBadge = { readonly letters: string; readonly colorIndex: number };

/**
 * A badge per recipe id. One letter ("G"); recipes that share it get the letters of their first two
 * words ("GA"), and if those are the same too, the letter with a number ("G1", "G2").
 */
export function recipeBadges(recipes: readonly Recipe[]): ReadonlyMap<string, RecipeBadge> {
  const first = recipes.map((recipe) => initials(recipe, 1));
  const two = recipes.map((recipe) => initials(recipe, 2));
  return new Map(
    recipes.map((recipe, index) => {
      const letters = isUnique(first, index)
        ? first[index]
        : isUnique(two, index)
          ? two[index]
          : `${first[index]}${index + 1}`;
      return [recipe.id, { letters, colorIndex: index }];
    }),
  );
}

function initials(recipe: Recipe, words: number): string {
  return recipe.title
    .split(/\s+/)
    .slice(0, words)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

function isUnique(texts: readonly string[], index: number): boolean {
  return texts.every((text, other) => other === index || text !== texts[index]);
}
