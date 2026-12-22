import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { ContentKind } from '@/core/content';
import type { NoteKind, Verdict } from '@/core/library';
import type { RecipeStage } from '@/core/week';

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

/** Leon's progress per recipe: his verdict, whether it's picked for this week and how far it is. */
export const recipeProgress = sqliteTable('recipe_progress', {
  recipeId: text().primaryKey(),
  verdict: text().$type<Verdict>().notNull(),
  pickedAt: text(),
  /** How far a picked recipe is; null when it isn't in this week. */
  stage: text().$type<RecipeStage>(),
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

/** Cooking progress per recipe step: when it was started, paused and done (ms since 1970, UTC), and minutes added to its timer. */
export const cookStep = sqliteTable(
  'cook_step',
  {
    recipeId: text().notNull(),
    stepIndex: integer().notNull(),
    startedAt: integer(),
    timerAt: integer(),
    pausedAt: integer(),
    doneAt: integer(),
    /** Minutes added (+) or taken off (−) the timer with +1 / −1 minute, in ms. */
    addedMs: integer().notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.recipeId, table.stepIndex] })],
);

/** Ticks of "Before you start" that aren't recipe steps (washing, the day before, cooking started). */
export const cookTick = sqliteTable('cook_tick', {
  key: text().primaryKey(),
});

/** Leon's notes on a recipe: why he picked a verdict, or why he stopped cooking. */
export const recipeNote = sqliteTable('recipe_note', {
  id: integer().primaryKey({ autoIncrement: true }),
  recipeId: text().notNull(),
  kind: text().$type<NoteKind>().notNull(),
  text: text().notNull(),
  createdAt: text().notNull(),
});
