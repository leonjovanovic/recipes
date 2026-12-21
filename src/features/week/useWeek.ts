import { router } from 'expo-router';

import { foodToBuy, mergeFood } from '@/core/kitchenCheck';
import { thisWeek } from '@/core/library';
import { effectiveStage } from '@/core/week';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useCookingRecipeId } from '@/data/cookRepository';
import { useDatabase } from '@/data/db';
import { useKitchenAnswers } from '@/data/kitchenCheckRepository';
import { setPicked, useProgress } from '@/data/progressRepository';
import { useWeekStage } from '@/data/weekRepository';

/** This week: the picked recipes, how far the loop is, and where each step opens. */
export function useWeek() {
  const db = useDatabase();
  const allRecipes = useRecipes();
  const recipes = thisWeek(allRecipes, useProgress());
  const cookingId = useCookingRecipeId();
  const toBuy = foodToBuy(mergeFood(recipes, useProductsById()), useKitchenAnswers().have);
  return {
    /** The picked recipes without the one being cooked, which has its own card. */
    recipes: recipes.filter((recipe) => recipe.id !== cookingId),
    empty: recipes.length === 0,
    stage: effectiveStage(useWeekStage(), recipes.length),
    cookingId,
    toBuyCount: toBuy.length,
    gettingRecipes: useSyncStatus().running && allRecipes.length === 0,
    remove: (id: string) => setPicked(db, id, false),
    openRecipes: () => router.navigate('/recipes'),
    openRecipe: (id: string) => router.push({ pathname: '/recipe/[id]', params: { id } }),
    openCook: (id: string) => router.push({ pathname: '/cook/[id]', params: { id } }),
    openKitchenCheck: () => router.push('/kitchen-check'),
    openShoppingList: () => router.push('/shopping-list'),
  };
}

/** Everything This week shows and does. */
export type Week = ReturnType<typeof useWeek>;
