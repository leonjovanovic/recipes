import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ProgressById, Verdict } from '@/core/library';

import { useDatabase, type DbExecutor } from './db';
import { recipeProgress } from './schema';
import { resetWeekIfEmpty } from './weekRepository';

/** Every recipe's progress, updating live. */
export function useProgress(): ProgressById {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(recipeProgress));
  return useMemo(
    () =>
      new Map(
        data.map((row) => [
          row.recipeId,
          {
            verdict: row.verdict,
            pickedAt: row.pickedAt ?? undefined,
            stage: row.stage ?? undefined,
          },
        ]),
      ),
    [data],
  );
}

/** Puts a recipe into this week (it needs its kitchen check), or takes it out. Its verdict and the other recipes stay as they are; taking out the last one starts the week over. */
export function setPicked(db: DbExecutor, recipeId: string, picked: boolean) {
  const values = picked
    ? { pickedAt: new Date().toISOString(), stage: 'check' as const }
    : { pickedAt: null, stage: null };
  db.transaction((tx) => {
    tx.insert(recipeProgress)
      .values({ recipeId, verdict: 'to-try', ...values })
      .onConflictDoUpdate({ target: recipeProgress.recipeId, set: values })
      .run();
    resetWeekIfEmpty(tx);
  });
}

/** Changes what Leon thinks of a recipe, any time. If it's in this week, it stays there. */
export function changeVerdict(db: DbExecutor, recipeId: string, verdict: Verdict) {
  db.insert(recipeProgress)
    .values({ recipeId, verdict })
    .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { verdict } })
    .run();
}

/** Saves Leon's verdict after cooking and takes the recipe out of this week. */
export function setVerdict(db: DbExecutor, recipeId: string, verdict: Verdict) {
  db.insert(recipeProgress)
    .values({ recipeId, verdict, pickedAt: null, stage: null })
    .onConflictDoUpdate({
      target: recipeProgress.recipeId,
      set: { verdict, pickedAt: null, stage: null },
    })
    .run();
}
