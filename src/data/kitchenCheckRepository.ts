import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ToolAnswer } from '@/core/kitchenCheck';

import { useDatabase, type DbExecutor } from './db';
import { kitchenAnswer } from './schema';

const HAVE = 'have';

/** The saved answers of the kitchen check, updating live. */
export function useKitchenAnswers() {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(kitchenAnswer));
  return useMemo(() => {
    const tools = new Map<string, ToolAnswer>();
    const have = new Set<string>();
    for (const row of data) {
      if (row.answer === HAVE) have.add(row.itemKey);
      else tools.set(row.itemKey, row.answer as ToolAnswer);
    }
    return { tools, have };
  }, [data]);
}

/** Saves the answer for a piece of kitchenware. */
export function setToolAnswer(db: DbExecutor, key: string, answer: ToolAnswer) {
  db.insert(kitchenAnswer)
    .values({ itemKey: key, answer })
    .onConflictDoUpdate({ target: kitchenAnswer.itemKey, set: { answer } })
    .run();
}

/** Ticks or unticks "have it" for an ingredient. */
export function setHave(db: DbExecutor, key: string, have: boolean) {
  if (have) {
    db.insert(kitchenAnswer).values({ itemKey: key, answer: HAVE }).onConflictDoNothing().run();
  } else {
    db.delete(kitchenAnswer).where(eq(kitchenAnswer.itemKey, key)).run();
  }
}

/** Forgets every answer, to start the kitchen check over. */
export function clearKitchenCheck(db: DbExecutor) {
  db.delete(kitchenAnswer).run();
}
