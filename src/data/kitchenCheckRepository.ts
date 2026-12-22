import { eq, inArray, like } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { TOOL_KEY_PREFIX, type BoughtAnswer, type ToolAnswer } from '@/core/kitchenCheck';

import { deleteAllRows, useDatabase, type DbExecutor } from './db';
import { kitchenAnswer, shoppingTick } from './schema';
import { writeSetting } from './settingsRepository';

const HAVE = 'have';
/** Bought at the last shopping and not answered yet. */
const BOUGHT = 'bought';
const STILL: BoughtAnswer = 'still';
const USED: BoughtAnswer = 'used';

/**
 * The saved answers of the kitchen check, updating live. `bought` holds the things from the last
 * shopping with their answer (undefined = still to answer); "still have it" also counts as `have`.
 */
export function useKitchenAnswers() {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(kitchenAnswer));
  return useMemo(() => {
    const tools = new Map<string, ToolAnswer>();
    const have = new Set<string>();
    const bought = new Map<string, BoughtAnswer | undefined>();
    for (const row of data) {
      if (row.answer === HAVE || row.answer === STILL) have.add(row.itemKey);
      if (row.answer === HAVE) continue;
      if (row.answer === BOUGHT) bought.set(row.itemKey, undefined);
      else if (row.answer === STILL || row.answer === USED) bought.set(row.itemKey, row.answer);
      else tools.set(row.itemKey, row.answer as ToolAnswer);
    }
    return { tools, have, bought };
  }, [data]);
}

/** Saves the answer for a piece of kitchenware. */
export function setToolAnswer(db: DbExecutor, key: string, answer: ToolAnswer) {
  saveAnswer(db, key, answer);
}

/** Saves whether something from the last shopping is still there. */
export function setBoughtAnswer(db: DbExecutor, key: string, answer: BoughtAnswer) {
  saveAnswer(db, key, answer);
}

/**
 * Makes the kitchen check ask about everything already bought (or in the basket): only Leon knows
 * what he used up. The shopping list starts without ticks again.
 */
export function askAboutBought(db: DbExecutor) {
  for (const { itemKey } of db.select().from(shoppingTick).all()) saveAnswer(db, itemKey, BOUGHT);
  db.update(kitchenAnswer).set({ answer: BOUGHT }).where(eq(kitchenAnswer.answer, STILL)).run();
  deleteAllRows(db, shoppingTick);
}

function saveAnswer(db: DbExecutor, key: string, answer: string) {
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

/** Clears the kitchenware answers only. */
export function resetTools(db: DbExecutor) {
  db.delete(kitchenAnswer)
    .where(like(kitchenAnswer.itemKey, `${TOOL_KEY_PREFIX}%`))
    .run();
}

/** Clears the ingredient ticks only; things from the last shopping are asked again. */
export function resetFood(db: DbExecutor) {
  db.delete(kitchenAnswer).where(eq(kitchenAnswer.answer, HAVE)).run();
  db.update(kitchenAnswer)
    .set({ answer: BOUGHT })
    .where(inArray(kitchenAnswer.answer, [STILL, USED]))
    .run();
}

/** Forgets every answer and shopping tick, when the week starts over. */
export function clearKitchenCheck(db: DbExecutor) {
  deleteAllRows(db, kitchenAnswer);
  deleteAllRows(db, shoppingTick);
  writeSetting(db, 'boughtAt', null);
}

/** Shopping list items in the basket, updating live. */
export function useShoppingTicks(): ReadonlySet<string> {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(shoppingTick));
  return useMemo(() => new Set(data.map((row) => row.itemKey)), [data]);
}

/** Ticks or unticks a shopping list item. */
export function setTicked(db: DbExecutor, key: string, ticked: boolean) {
  if (ticked) db.insert(shoppingTick).values({ itemKey: key }).onConflictDoNothing().run();
  else db.delete(shoppingTick).where(eq(shoppingTick.itemKey, key)).run();
}
