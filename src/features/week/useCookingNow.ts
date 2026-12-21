import { router } from 'expo-router';

import { cookingSummary } from '@/core/cooking';
import { FINISHED_TICK, useCookState, useCookTicks } from '@/data/cookRepository';
import { useCookRecipe } from '@/data/packMinutesRepository';
import { useNow } from '@/ui/useNow';

/** The recipe being cooked in a few lines, ticking every second. Undefined until it's loaded. */
export function useCookingNow(recipeId: string) {
  const recipe = useCookRecipe(recipeId);
  const state = useCookState(recipeId);
  const finished = useCookTicks(recipeId).has(FINISHED_TICK);
  const now = useNow();
  if (!recipe) return undefined;
  return {
    title: recipe.title,
    finished,
    ...cookingSummary(recipe, state, now),
    open: () => router.push({ pathname: '/cook/[id]', params: { id: recipeId } }),
  };
}

/** What the cooking card and the cooking bar show. */
export type CookingNow = NonNullable<ReturnType<typeof useCookingNow>>;
