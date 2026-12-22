import { router } from 'expo-router';
import { useState } from 'react';

import type { Recipe } from '@/core/content';
import {
  filterCounts,
  filterRecipes,
  progressOf,
  type LibraryFilter,
  type Verdict,
} from '@/core/library';
import { useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useProgress } from '@/data/progressRepository';
import { useWeekPicks } from '@/data/useWeekPicks';

/** A recipe row: the recipe, its verdict and whether it's in this week. */
export type LibraryItem = {
  readonly recipe: Recipe;
  readonly verdict: Verdict;
  readonly picked: boolean;
};

/** The Recipes tab: the filtered list. Sync runs by itself (ContentSyncHost); its status is on the Profile. */
export function useLibrary() {
  const picks = useWeekPicks();
  const recipes = useRecipes();
  const progress = useProgress();
  const [filter, setFilter] = useState<LibraryFilter>('all');

  const item = (recipe: Recipe): LibraryItem => {
    const { verdict, pickedAt } = progressOf(progress, recipe.id);
    return { recipe, verdict, picked: pickedAt !== undefined };
  };

  return {
    list: filterRecipes(recipes, progress, filter).map(item),
    counts: filterCounts(recipes, progress),
    filter,
    setFilter,
    togglePick: (entry: LibraryItem) =>
      entry.picked ? picks.takeOut(entry.recipe) : picks.add(entry.recipe),
    takeOutDialog: picks.dialog,
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    syncing: useSyncStatus().running,
  };
}
