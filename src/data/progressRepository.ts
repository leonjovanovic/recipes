import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ProgressById, Verdict } from '@/core/library';

import { useDatabase, type DbExecutor } from './db';
import { askAboutBought } from './kitchenCheckRepository';
import { recipeProgress } from './schema';
import { resetWeekIfEmpty, setWeekStage } from './weekRepository';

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

/** Puts a recipe into this week, or takes it out. Its verdict stays as it is. A new pick needs a kitchen check again, which then asks what's left of the last shopping; taking out the last one starts the week over. */
export function setPicked(db: DbExecutor, recipeId: string, picked: boolean) {
  const pickedAt = picked ? new Date().toISOString() : null;
  db.transaction((tx) => {
    if (picked) {
      setWeekStage(tx, 'picking');
      askAboutBought(tx);
    }
    tx.insert(recipeProgress)
      .values({ recipeId, verdict: 'to-try', pickedAt })
      .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { pickedAt } })
      .run();
    resetWeekIfEmpty(tx);
  });
}

/** Saves Leon's verdict after cooking and takes the recipe out of this week. */
export function setVerdict(db: DbExecutor, recipeId: string, verdict: Verdict) {
  db.insert(recipeProgress)
    .values({ recipeId, verdict, pickedAt: null })
    .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { verdict, pickedAt: null } })
    .run();
}
