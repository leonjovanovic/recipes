import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ProgressById } from '@/core/library';

import { useDatabase, type DbExecutor } from './db';
import { recipeProgress } from './schema';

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

/** Puts a recipe into this week, or takes it out. Its verdict stays as it is. */
export function setPicked(db: DbExecutor, recipeId: string, picked: boolean) {
  const pickedAt = picked ? new Date().toISOString() : null;
  db.insert(recipeProgress)
    .values({ recipeId, verdict: 'to-try', pickedAt })
    .onConflictDoUpdate({ target: recipeProgress.recipeId, set: { pickedAt } })
    .run();
}
