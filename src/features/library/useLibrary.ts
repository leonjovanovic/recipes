import { router } from 'expo-router';

import type { Recipe } from '@/core/content';
import { progressOf, recipesByVerdict } from '@/core/library';
import { useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useLatestNotes } from '@/data/cookRepository';
import { useProgress } from '@/data/progressRepository';
import { useWeekPicks } from '@/data/useWeekPicks';

/** A recipe card: the recipe, Leon's last note on it and whether it's in this week. */
export type LibraryItem = {
  readonly recipe: Recipe;
  readonly note?: string;
  readonly picked: boolean;
};

/** The Recipes tab: every recipe by verdict. Sync runs by itself (ContentSyncHost); its status is on the Profile. */
export function useLibrary() {
  const picks = useWeekPicks();
  const recipes = useRecipes();
  const progress = useProgress();
  const notes = useLatestNotes();

  const item = (recipe: Recipe): LibraryItem => ({
    recipe,
    note: notes.get(recipe.id),
    picked: progressOf(progress, recipe.id).pickedAt !== undefined,
  });
  const byVerdict = recipesByVerdict(recipes, progress);

  return {
    sections: {
      'to-try': byVerdict['to-try'].map(item),
      favourite: byVerdict.favourite.map(item),
      everyday: byVerdict.everyday.map(item),
      'not-again': byVerdict['not-again'].map(item),
    },
    empty: recipes.length === 0,
    togglePick: (entry: LibraryItem) => picks.toggle(entry.recipe, entry.picked),
    takeOutDialog: picks.dialog,
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    syncing: useSyncStatus().running,
  };
}

/** Everything the Recipes tab shows and does. */
export type Library = ReturnType<typeof useLibrary>;
