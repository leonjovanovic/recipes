import { useState } from 'react';

import type { Recipe } from '@/core/content';

import { takeOutOfWeek, useCookingRecipeId } from './cookRepository';
import { useDatabase } from './db';
import { setPicked } from './progressRepository';
import { cancelTimerAlerts } from './timerNotifications';

/**
 * Puts recipes into this week and takes them out. Taking one out forgets its cooking steps and
 * timers; while it's being cooked, `dialog` asks first (give it to TakeOutDialog).
 */
export function useWeekPicks() {
  const db = useDatabase();
  const cookingId = useCookingRecipeId();
  const [asking, setAsking] = useState<Recipe | undefined>(undefined);

  const takeOutNow = (id: string) => {
    takeOutOfWeek(db, id);
    void cancelTimerAlerts(id);
  };

  return {
    add: (recipe: Recipe) => setPicked(db, recipe.id, true),
    takeOut: (recipe: Recipe) =>
      recipe.id === cookingId ? setAsking(recipe) : takeOutNow(recipe.id),
    dialog: {
      title: asking?.title,
      onStop: () => {
        if (asking) takeOutNow(asking.id);
        setAsking(undefined);
      },
      onClose: () => setAsking(undefined),
    },
  };
}
