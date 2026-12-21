import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ProgressById, Verdict } from '@/core/library';

import { useDatabase, type DbExecutor } from './db';
import { recipeProgress } from './schema';
import { writeSetting } from './settingsRepository';

/** Every recipe's progress, updating live. */
export function useProgress(): ProgressById {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(recipeProgress));
  return useMemo(
    () =>
      new Map(
        data.map((row) => [
          row.recipeId,
          { verdict: row.verdict, pickedAt: row.pickedAt ?? undefined },
        ]),
      ),
    [data],
  );
}

/** Puts a recipe into this week, or takes it out. Its verdict stays as it is. A new pick needs a kitchen check again. */
export function setPicked(db: DbExecutor, recipeId: string, picked: boolean) {
  const pickedAt = picked ? new Date().toISOString() : null;
  if (picked) writeSetting(db, 'weekStage', 'picking');
  db.insert(recipeProgress)
    .values({ recipeId, verdict: 'to-try', pickedAt })
    .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { pickedAt } })
    .run();
}

/** Saves Leon's verdict after cooking and takes the recipe out of this week. */
export function setVerdict(db: DbExecutor, recipeId: string, verdict: Verdict) {
  db.insert(recipeProgress)
    .values({ recipeId, verdict, pickedAt: null })
    .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { verdict, pickedAt: null } })
    .run();
}
