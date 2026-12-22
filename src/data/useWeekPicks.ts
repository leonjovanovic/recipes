import { useState } from 'react';

import type { Recipe } from '@/core/content';

import { takeOutOfWeek, useCookingRecipeId } from './cookRepository';
import { useDatabase } from './db';
import { useKitchenAnswers } from './kitchenCheckRepository';
import { setPicked, useProgress } from './progressRepository';
import { cancelTimerAlerts } from './timerNotifications';

/** What the question says: the recipe, whether it's being cooked, and whether it's the last one. */
export type TakeOutQuestion = { title: string; cooking: boolean; last: boolean };

/**
 * Puts recipes into this week and takes them out. Taking one out forgets its cooking steps and
 * timers, so `dialog` asks first (give it to TakeOutDialog).
 */
export function useWeekPicks() {
  const db = useDatabase();
  const cookingId = useCookingRecipeId();
  const answers = useKitchenAnswers();
  const progress = useProgress();
  const [asking, setAsking] = useState<Recipe | undefined>(undefined);

  const pickedCount = [...progress.values()].filter((row) => row.pickedAt !== undefined).length;
  const hasAnswers = answers.tools.size + answers.have.size + answers.bought.size > 0;
  /** Something would be lost: cooking steps, a finished kitchen check, or all answers with the last recipe. */
  const losesWork = (id: string) =>
    id === cookingId ||
    (progress.get(id)?.stage ?? 'check') !== 'check' ||
    (pickedCount === 1 && hasAnswers);
  const question: TakeOutQuestion | undefined = asking && {
    title: asking.title,
    cooking: asking.id === cookingId,
    last: pickedCount === 1,
  };

  const takeOutNow = (id: string) => {
    takeOutOfWeek(db, id);
    void cancelTimerAlerts(id);
  };

  return {
    /** Asks, then takes the recipe out. */
    takeOut: (recipe: Recipe) => setAsking(recipe),
    /** Adds or takes out with one tap while choosing recipes; asks when something would be lost. */
    toggle: (recipe: Recipe, picked: boolean) => {
      if (!picked) setPicked(db, recipe.id, true);
      else if (losesWork(recipe.id)) setAsking(recipe);
      else takeOutNow(recipe.id);
    },
    dialog: {
      question,
      onTakeOut: () => {
        if (asking) takeOutNow(asking.id);
        setAsking(undefined);
      },
      onClose: () => setAsking(undefined),
    },
  };
}
