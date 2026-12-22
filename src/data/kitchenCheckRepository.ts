import { and, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { BoughtAnswer, ToolAnswer } from '@/core/kitchenCheck';

import { deleteAllRows, useDatabase, type DbExecutor } from './db';
import { kitchenAnswer, shoppingTick } from './schema';
import { writeSetting } from './settingsRepository';

const HAVE = 'have';
/** At home after the last shopping, and not asked about yet. */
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
 * After shopping: everything ticked or already there counts as "at home", to be asked about the next
 * time a recipe needs it (only Leon knows what he used up). Without `keys`: every ingredient.
 */
export function rememberAtHome(db: DbExecutor, keys?: readonly string[]) {
  const ticked = keys ? inArray(shoppingTick.itemKey, [...keys]) : isNotNull(shoppingTick.itemKey);
  for (const { itemKey } of db.select().from(shoppingTick).where(ticked).all())
    setAtHome(db, itemKey);
  db.delete(shoppingTick).where(ticked).run();
  const mine = keys ? inArray(kitchenAnswer.itemKey, [...keys]) : isNotNull(kitchenAnswer.itemKey);
  db.update(kitchenAnswer)
    .set({ answer: BOUGHT })
    .where(and(mine, inArray(kitchenAnswer.answer, [HAVE, STILL])))
    .run();
  db.delete(kitchenAnswer)
    .where(and(mine, eq(kitchenAnswer.answer, USED)))
    .run();
}

/** Bought, and enough for the recipes that still have to be shopped for: it leaves their list. */
export function takeOffList(db: DbExecutor, keys: readonly string[]) {
  const ticked = inArray(shoppingTick.itemKey, [...keys]);
  for (const { itemKey } of db.select().from(shoppingTick).where(ticked).all())
    saveAnswer(db, itemKey, HAVE);
  db.delete(shoppingTick).where(ticked).run();
}

/** Something is at home after all, e.g. bought later. */
export function setAtHome(db: DbExecutor, key: string) {
  saveAnswer(db, key, BOUGHT);
}

/** Something isn't at home: no answer and no tick, so it has to be bought. */
export function setMissing(db: DbExecutor, key: string) {
  setHave(db, key, false);
  setTicked(db, key, false);
}

/** Back to shopping: what's at home shows as ticked on the list again. */
export function tickAgain(db: DbExecutor, keys: readonly string[]) {
  const atHome = and(inArray(kitchenAnswer.itemKey, [...keys]), eq(kitchenAnswer.answer, BOUGHT));
  for (const { itemKey } of db.select().from(kitchenAnswer).where(atHome).all())
    setTicked(db, itemKey, true);
  db.delete(kitchenAnswer).where(atHome).run();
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

/** Clears these answers. Things from the last shopping are asked again. */
export function resetAnswers(db: DbExecutor, keys: readonly string[]) {
  const mine = inArray(kitchenAnswer.itemKey, [...keys]);
  db.update(kitchenAnswer)
    .set({ answer: BOUGHT })
    .where(and(mine, inArray(kitchenAnswer.answer, [STILL, USED])))
    .run();
  db.delete(kitchenAnswer)
    .where(and(mine, ne(kitchenAnswer.answer, BOUGHT)))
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
