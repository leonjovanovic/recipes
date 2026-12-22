import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { foodToBuy, mergeFood } from '@/core/kitchenCheck';
import { thisWeek } from '@/core/library';
import { effectiveStage } from '@/core/week';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useCookingRecipeId } from '@/data/cookRepository';
import { useKitchenAnswers } from '@/data/kitchenCheckRepository';
import { useProgress } from '@/data/progressRepository';
import { useWeekPicks } from '@/data/useWeekPicks';
import { useWeekStage } from '@/data/weekRepository';

/** This week: the picked recipes, how far the loop is, and where each step opens. */
export function useWeek() {
  const allRecipes = useRecipes();
  const recipes = thisWeek(allRecipes, useProgress());
  const cookingId = useCookingRecipeId();
  const picks = useWeekPicks();
  const [editing, setEditing] = useState(false);
  useFocusEffect(useCallback(() => () => setEditing(false), [setEditing]));
  const toBuy = foodToBuy(mergeFood(recipes, useProductsById()), useKitchenAnswers().have);
  return {
    /** The picked recipes without the one being cooked, which has its own card. */
    recipes: recipes.filter((recipe) => recipe.id !== cookingId),
    empty: recipes.length === 0,
    stage: effectiveStage(useWeekStage(), recipes.length),
    cookingId,
    toBuyCount: toBuy.length,
    gettingRecipes: useSyncStatus().running && allRecipes.length === 0,
    /** While editing, every recipe has a bin instead of its next step. Ends when Leon leaves the tab. */
    editing,
    toggleEditing: () => setEditing(!editing),
    remove: picks.takeOut,
    takeOutDialog: picks.dialog,
    openRecipes: () => router.navigate('/recipes'),
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    openCook: (id: string) => router.push({ pathname: '/cook/[id]', params: { id } }),
    openKitchenCheck: () => router.push('/kitchen-check'),
    openShoppingList: () => router.push('/shopping-list'),
  };
}

/** Everything This week shows and does. */
export type Week = ReturnType<typeof useWeek>;
