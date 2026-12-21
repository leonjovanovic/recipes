import { router } from 'expo-router';
import { useEffect, useState } from 'react';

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
import { runContentSync, useSyncStatus, type SyncStatus } from '@/data/contentSync';
import { useCookingRecipeId } from '@/data/cookRepository';
import { useDatabase } from '@/data/db';
import { setPicked, useProgress } from '@/data/progressRepository';
import { useKitchenAnswers } from '@/data/kitchenCheckRepository';
import { useSetting } from '@/data/settingsRepository';
import { useWeekStage } from '@/data/weekRepository';

/** A message under the recipe list: GitHub couldn't be reached, or files were skipped. */
export type SyncNotice = { readonly tone: 'info' | 'warn' | 'error'; readonly text: string };

/** A recipe row: the recipe, its verdict and whether it's in this week. */
export type LibraryItem = {
  readonly recipe: Recipe;
  readonly verdict: Verdict;
  readonly picked: boolean;
};

/** The Library: this week's recipes, the filtered list, and Sync (once on open, and on demand). */
export function useLibrary() {
  const db = useDatabase();
  const recipes = useRecipes();
  const progress = useProgress();
  const lastSyncedAt = useSetting('lastSyncedAt');
  const status = useSyncStatus();
  const [filter, setFilter] = useState<LibraryFilter>('all');
  const weekRecipes = thisWeek(recipes, progress);
  const toBuyCount = foodToBuy(
    mergeFood(weekRecipes, useProductsById()),
    useKitchenAnswers().have,
  ).length;
  const stage = effectiveStage(useWeekStage(), weekRecipes.length);

  useEffect(() => {
    void runContentSync(db);
  }, [db]);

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
    lastSyncedAt,
    syncing: status.running,
    notice: noticeFor(status),
    sync: () => void runContentSync(db),
  };
}

function noticeFor(status: SyncStatus): SyncNotice | null {
  if (!status.last) return null;
  if ('error' in status.last) {
    return { tone: 'error', text: `${status.last.error} Showing the recipes saved on this phone.` };
  }
  const result = status.last.result;
  const summary = `Last sync: ${result.recipesOnGitHub} recipes and ${result.productsOnGitHub} products on GitHub, ${result.saved} files updated.`;
  if (result.skipped.length === 0) return { tone: 'info', text: summary };
  const lines = result.skipped.map((file) => `• ${file.path}: ${file.reason}`);
  const count = result.skipped.length === 1 ? '1 file' : `${result.skipped.length} files`;
  return { tone: 'warn', text: `${summary}\n${count} couldn't be read:\n${lines.join('\n')}` };
}
