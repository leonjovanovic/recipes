import { summarizeProgress, type ProgressSummary } from '@/core/cloudSync';
import type { PackMinutesById } from '@/core/packMinutes';
import { stageFromLegacy, type LegacyWeekStage } from '@/core/week';

import { deleteAllRows, type Database, type DbExecutor } from './db';
import { rememberAtHome } from './kitchenCheckRepository';
import * as schema from './schema';
import { readSetting, writeSetting } from './settingsRepository';

const BACKUP_SCHEMA_VERSION = 1;

type RowOf<Table extends { $inferSelect: unknown }> = Table['$inferSelect'];

/**
 * Leon's progress, to rebuild it on any phone: verdicts and picks, notes, kitchen check answers,
 * shopping ticks and the minutes set from packs. Recipes come from GitHub; cooking progress stays on the phone.
 */
export type BackupFile = {
  schemaVersion: number;
  exportedAt: string;
  recipeProgress: RowOf<typeof schema.recipeProgress>[];
  recipeNotes: RowOf<typeof schema.recipeNote>[];
  kitchenAnswers: RowOf<typeof schema.kitchenAnswer>[];
  shoppingTicks: RowOf<typeof schema.shoppingTick>[];
  /** One stage for the whole week: only in backups made before 22 Dec 2026, now each recipe has its own. */
  weekStage?: LegacyWeekStage;
  /** Missing in backups made before 22 Dec 2026. */
  packMinutes?: PackMinutesById;
};

/** Reads the progress tables into one backup object. */
export function createBackup(db: Database): BackupFile {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    recipeProgress: db.select().from(schema.recipeProgress).all(),
    recipeNotes: db.select().from(schema.recipeNote).all(),
    kitchenAnswers: db.select().from(schema.kitchenAnswer).all(),
    shoppingTicks: db.select().from(schema.shoppingTick).all(),
    packMinutes: readSetting(db, 'packMinutes'),
  };
}

/** Thrown when a backup was made by a newer app version than this one. */
export class BackupTooNewError extends Error {}

/** Parses backup JSON and checks that this app version can read it. */
export function parseBackup(json: string): BackupFile {
  const backup = JSON.parse(json) as BackupFile;
  if (backup.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new BackupTooNewError('This backup is from a newer app version. Update the app first.');
  }
  const lists = [
    backup.recipeProgress,
    backup.recipeNotes,
    backup.kitchenAnswers,
    backup.shoppingTicks,
  ];
  if (!lists.every(Array.isArray)) {
    throw new Error('This file is not a backup this app version can read.');
  }
  return backup;
}

/** The backup's data as text, without the time it was made: same data → same text. */
export function backupComparisonText(backup: BackupFile): string {
  return JSON.stringify({ ...backup, exportedAt: undefined });
}

/** What a backup holds, counted for the "pick a side" popup and the Profile. */
export function summarizeBackup(backup: BackupFile): ProgressSummary {
  return summarizeProgress(backup.recipeProgress, backup.recipeNotes.length);
}

/** The progress rows, with a stage per picked recipe also when the backup only knows the week's. */
function withStages({ recipeProgress, weekStage }: BackupFile): BackupFile['recipeProgress'] {
  return recipeProgress.map((row) => ({
    ...row,
    stage: row.pickedAt === null ? null : (row.stage ?? stageFromLegacy(weekStage)),
  }));
}

/** Replaces all progress on this phone with the backup, in one transaction. Cooking progress stays. */
export function restoreBackup(db: Database, backup: BackupFile) {
  db.transaction((tx: DbExecutor) => {
    deleteAllRows(tx, schema.recipeProgress);
    deleteAllRows(tx, schema.recipeNote);
    deleteAllRows(tx, schema.kitchenAnswer);
    deleteAllRows(tx, schema.shoppingTick);
    if (backup.recipeProgress.length > 0)
      tx.insert(schema.recipeProgress).values(withStages(backup)).run();
    if (backup.recipeNotes.length > 0)
      tx.insert(schema.recipeNote).values(backup.recipeNotes).run();
    if (backup.kitchenAnswers.length > 0)
      tx.insert(schema.kitchenAnswer).values(backup.kitchenAnswers).run();
    if (backup.shoppingTicks.length > 0)
      tx.insert(schema.shoppingTick).values(backup.shoppingTicks).run();
    if (backup.weekStage === 'cooking') rememberAtHome(tx);
    if (backup.packMinutes) writeSetting(tx, 'packMinutes', backup.packMinutes);
  });
}
