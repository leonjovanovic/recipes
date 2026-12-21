import type { WeekStage } from '@/core/week';

import type { DbExecutor } from './db';
import { useSetting, writeSetting } from './settingsRepository';

/** This week's saved stage (undefined = never set), updating live. */
export function useWeekStage(): WeekStage | undefined {
  return useSetting('weekStage');
}

/** Moves this week to a stage. */
export function setWeekStage(db: DbExecutor, stage: WeekStage) {
  writeSetting(db, 'weekStage', stage);
}
