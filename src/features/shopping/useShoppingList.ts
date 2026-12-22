import { router } from 'expo-router';
import { useState } from 'react';

import type { Recipe } from '@/core/content';
import { foodToBuy, mergeFood } from '@/core/kitchenCheck';
import { thisWeek } from '@/core/library';
import { groupByStore, shoppingItems, totalEuro } from '@/core/shoppingList';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useDatabase } from '@/data/db';
import { setTicked, useKitchenAnswers, useShoppingTicks } from '@/data/kitchenCheckRepository';
import { useProgress } from '@/data/progressRepository';
import { writeSetting } from '@/data/settingsRepository';
import { setWeekStage } from '@/data/weekRepository';

/** The shopping list for this week: what the kitchen check left to buy, by store and aisle. */
export function useShoppingList() {
  const db = useDatabase();
  const recipes = thisWeek(useRecipes(), useProgress());
  const toBuy = foodToBuy(mergeFood(recipes, useProductsById()), useKitchenAnswers().have);
  const ticks = useShoppingTicks();
  const [onlyRecipe, setOnlyRecipe] = useState<Recipe | undefined>(undefined);
  const shown = onlyRecipe && recipes.includes(onlyRecipe) ? onlyRecipe : undefined;
  const items = shoppingItems(toBuy, shown);
  const allItems = shoppingItems(toBuy);

  return {
    recipes,
    onlyRecipe: shown,
    setOnlyRecipe,
    groups: groupByStore(items),
    count: items.length,
    tickedCount: items.filter((item) => ticks.has(item.key)).length,
    unticked: allItems.filter((item) => !ticks.has(item.key)),
    total: totalEuro(items),
    isTicked: (key: string) => ticks.has(key),
    toggle: (key: string) => setTicked(db, key, !ticks.has(key)),
    finish: () => {
      setWeekStage(db, 'cooking');
      writeSetting(db, 'boughtAt', new Date().toISOString());
      router.dismissTo('/');
    },
    editKitchenCheck: () => router.push('/kitchen-check'),
  };
}
