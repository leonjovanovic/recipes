import { useRecipes } from './contentRepository';
import { FINISHED_TICK, stopCooking, useCookingRecipeId, useCookTicks } from './cookRepository';
import { useDatabase } from './db';
import { cancelTimerAlerts } from './timerNotifications';

/** The recipe that is being cooked (or waits for its rating), seen from another one; undefined when there is none. */
export function useOtherCooking(recipeId?: string) {
  const db = useDatabase();
  const cookingId = useCookingRecipeId();
  const recipes = useRecipes();
  const finished = useCookTicks(cookingId ?? '').has(FINISHED_TICK);
  if (cookingId === undefined || cookingId === recipeId) return undefined;
  return {
    id: cookingId,
    title: recipes.find((recipe) => recipe.id === cookingId)?.title ?? 'Another recipe',
    finished,
    /** Clears its steps and timers; it stays in this week. */
    stop: () => {
      stopCooking(db, cookingId, false, '');
      void cancelTimerAlerts(cookingId);
    },
  };
}
