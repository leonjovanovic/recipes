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
import { useDatabase } from '@/data/db';
import { setPicked, useProgress } from '@/data/progressRepository';

/** A recipe row: the recipe, its verdict and whether it's in this week. */
export type LibraryItem = {
  readonly recipe: Recipe;
  readonly verdict: Verdict;
  readonly picked: boolean;
};

/** The Recipes tab: the filtered list. Sync runs by itself (ContentSyncHost); its status is on the Profile. */
export function useLibrary() {
  const db = useDatabase();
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
    togglePick: (entry: LibraryItem) => setPicked(db, entry.recipe.id, !entry.picked),
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    syncing: useSyncStatus().running,
  };
}
