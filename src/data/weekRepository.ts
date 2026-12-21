import { isNotNull } from 'drizzle-orm';

import type { WeekStage } from '@/core/week';

import type { DbExecutor } from './db';
import { clearKitchenCheck } from './kitchenCheckRepository';
import { recipeProgress } from './schema';
import { useSetting, writeSetting } from './settingsRepository';

/** This week's saved stage (undefined = never set), updating live. */
export function useWeekStage(): WeekStage | undefined {
  return useSetting('weekStage');
}

/** Moves this week to a stage. */
export function setWeekStage(db: DbExecutor, stage: WeekStage) {
  writeSetting(db, 'weekStage', stage);
}

/** Starts the week over (kitchen answers, shopping ticks and stage) once no recipe is picked any more. */
export function resetWeekIfEmpty(db: DbExecutor) {
  const stillPicked = db
    .select()
    .from(recipeProgress)
    .where(isNotNull(recipeProgress.pickedAt))
    .all();
  if (stillPicked.length > 0) return;
  clearKitchenCheck(db);
  setWeekStage(db, 'picking');
}
