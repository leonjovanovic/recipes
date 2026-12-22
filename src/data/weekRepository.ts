import { and, inArray, isNotNull } from 'drizzle-orm';

import type { RecipeStage } from '@/core/week';

import type { DbExecutor } from './db';
import {
  clearKitchenCheck,
  rememberAtHome,
  setMissing,
  takeOffList,
  tickAgain,
} from './kitchenCheckRepository';
import { recipeProgress } from './schema';
import { writeSetting } from './settingsRepository';

/** Puts these recipes on the shopping list: their kitchen check is done. */
export function moveToShopping(db: DbExecutor, recipeIds: readonly string[]) {
  setStage(db, recipeIds, 'shop');
}

/**
 * Everything is at home: these recipes are ready to cook. Their ingredients (`itemKeys`) count as
 * bought, so the next kitchen check that needs one asks whether there's enough left. Not so for
 * `stillNeeded`: recipes that wait for their shopping have those now too.
 */
export function moveToReady(
  db: DbExecutor,
  recipeIds: readonly string[],
  itemKeys: readonly string[],
  stillNeeded: ReadonlySet<string>,
) {
  if (recipeIds.length === 0) return;
  db.transaction((tx) => {
    setStage(tx, recipeIds, 'ready');
    takeOffList(tx, [...stillNeeded]);
    rememberAtHome(
      tx,
      itemKeys.filter((key) => !stillNeeded.has(key)),
    );
    writeSetting(tx, 'boughtAt', new Date().toISOString());
  });
}

/** Something is missing for a ready recipe: back to the shopping list, with the rest ticked. */
export function buyAgain(
  db: DbExecutor,
  recipeId: string,
  missingKey: string,
  itemKeys: readonly string[],
) {
  db.transaction((tx) => {
    setStage(tx, [recipeId], 'shop');
    tickAgain(tx, itemKeys);
    setMissing(tx, missingKey);
  });
}

/** Starts the week over (kitchen answers and shopping ticks) once no recipe is picked any more. */
export function resetWeekIfEmpty(db: DbExecutor) {
  const stillPicked = db
    .select()
    .from(recipeProgress)
    .where(isNotNull(recipeProgress.pickedAt))
    .all();
  if (stillPicked.length === 0) clearKitchenCheck(db);
}

function setStage(db: DbExecutor, recipeIds: readonly string[], stage: RecipeStage) {
  db.update(recipeProgress)
    .set({ stage })
    .where(
      and(inArray(recipeProgress.recipeId, [...recipeIds]), isNotNull(recipeProgress.pickedAt)),
    )
    .run();
}
