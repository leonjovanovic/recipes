import { router } from 'expo-router';

import { useRecipes } from '@/data/contentRepository';
import {
  FINISHED_TICK,
  stopCooking,
  useCookingRecipeId,
  useCookTicks,
} from '@/data/cookRepository';
import { useDatabase } from '@/data/db';
import { cancelTimerAlerts } from '@/data/timerNotifications';

/** Another recipe that is still being cooked (or waits for its rating) while this one is opened; undefined when there is none. */
export function useOtherCooking(recipeId: string) {
  const db = useDatabase();
  const cookingId = useCookingRecipeId();
  const recipes = useRecipes();
  const finished = useCookTicks(cookingId ?? '').has(FINISHED_TICK);
  if (cookingId === undefined || cookingId === recipeId) return undefined;
  return {
    title: recipes.find((recipe) => recipe.id === cookingId)?.title ?? 'Another recipe',
    finished,
    open: () => router.replace({ pathname: '/cook/[id]', params: { id: cookingId } }),
    /** Clears its steps and timers; it stays in this week. */
    stop: () => {
      stopCooking(db, cookingId, false, '');
      void cancelTimerAlerts(cookingId);
    },
  };
}

/** The other recipe being cooked, and what Leon can do about it. */
export type OtherCooking = NonNullable<ReturnType<typeof useOtherCooking>>;
