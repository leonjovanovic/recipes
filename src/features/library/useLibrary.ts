import { router } from 'expo-router';
import { useState } from 'react';

import type { Recipe } from '@/core/content';
import { foodToBuy, mergeFood } from '@/core/kitchenCheck';
import {
  filterCounts,
  filterRecipes,
  progressOf,
  thisWeek,
  type LibraryFilter,
  type Verdict,
} from '@/core/library';
import { effectiveStage } from '@/core/week';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useCookingRecipeId } from '@/data/cookRepository';
import { useDatabase } from '@/data/db';
import { setPicked, useProgress } from '@/data/progressRepository';
import { useKitchenAnswers } from '@/data/kitchenCheckRepository';
import { useWeekStage } from '@/data/weekRepository';

/** A recipe row: the recipe, its verdict and whether it's in this week. */
export type LibraryItem = {
  readonly recipe: Recipe;
  readonly verdict: Verdict;
  readonly picked: boolean;
};

/** The Library: this week's recipes and the filtered list. Sync runs by itself (ContentSyncHost); its status is on the Profile. */
export function useLibrary() {
  const db = useDatabase();
  const recipes = useRecipes();
  const progress = useProgress();
  const syncing = useSyncStatus().running;
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const weekRecipes = thisWeek(recipes, progress);
  const toBuyCount = foodToBuy(
    mergeFood(weekRecipes, useProductsById()),
    useKitchenAnswers().have,
  ).length;
  const stage = effectiveStage(useWeekStage(), weekRecipes.length);

  const item = (recipe: Recipe): LibraryItem => {
    const { verdict, pickedAt } = progressOf(progress, recipe.id);
    return { recipe, verdict, picked: pickedAt !== undefined };
  };

  return {
    week: weekRecipes.map(item),
    stage,
    cookingId: useCookingRecipeId(),
    toBuyCount,
    list: filterRecipes(recipes, progress, filter).map(item),
    counts: filterCounts(recipes, progress),
    filter,
    setFilter,
    togglePick: (entry: LibraryItem) => setPicked(db, entry.recipe.id, !entry.picked),
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    openKitchenCheck: () => router.push('/kitchen-check'),
    openShoppingList: () => router.push('/shopping-list'),
    openCook: (id: string) => router.push({ pathname: '/cook/[id]', params: { id } }),
    syncing,
  };
}
