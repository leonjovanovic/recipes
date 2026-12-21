import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { ContentKind } from '@/core/content';
import type { Verdict } from '@/core/library';

/** Content files downloaded from GitHub: one row per recipe or product file, already checked. */
export const contentFile = sqliteTable('content_file', {
  path: text().primaryKey(),
  sha: text().notNull(),
  kind: text().$type<ContentKind>().notNull(),
  data: text({ mode: 'json' }).notNull(),
  syncedAt: text().notNull(),
});

/** Small app settings, one JSON value per key. */
export const appSetting = sqliteTable('app_setting', {
  key: text().primaryKey(),
  value: text({ mode: 'json' }).notNull(),
});

/** Leon's progress per recipe: his verdict and whether it's picked for this week. Backed up later. */
export const recipeProgress = sqliteTable('recipe_progress', {
  recipeId: text().primaryKey(),
  verdict: text().$type<Verdict>().notNull(),
  pickedAt: text(),
});

/** Answers of the current kitchen check: kitchenware ("ready", "wash", "missing") and ingredients ("have"). */
export const kitchenAnswer = sqliteTable('kitchen_answer', {
  itemKey: text().primaryKey(),
  answer: text().notNull(),
});

/** Shopping list items ticked as "in the basket". */
export const shoppingTick = sqliteTable('shopping_tick', {
  itemKey: text().primaryKey(),
});
