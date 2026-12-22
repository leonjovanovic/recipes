import { useSyncExternalStore } from 'react';

import { CONTENT_CHECK_VERSION, ContentError, parseContentFile } from '@/core/parseContent';
import { contentKindOf, planSync, type ContentFileRef } from '@/core/syncPlan';

import {
  applyContentChanges,
  readContentRefs,
  readProducts,
  readRecipePaths,
  type ContentRow,
} from './contentRepository';
import { clearCooking, readBusyRecipeIds } from './cookRepository';
import type { DbExecutor } from './db';
import { fetchContentFile, fetchRemoteContent, GitHubError } from './githubContent';
import { savePhotos } from './productPhotos';
import { readSetting, writeSetting } from './settingsRepository';
import { cancelTimerAlerts } from './timerNotifications';

/** A file Sync couldn't use, and why. The saved older version (if any) stays. */
export type SkippedFile = { readonly path: string; readonly reason: string };

/** What one Sync changed on the phone. */
export type SyncResult = {
  /** Recipe and product files on GitHub. */
  readonly recipesOnGitHub: number;
  readonly productsOnGitHub: number;
  readonly saved: number;
  readonly removed: number;
  readonly skipped: readonly SkippedFile[];
};

type Downloaded = { row: ContentRow } | { skipped: SkippedFile };

/**
 * Makes the phone's content match GitHub: downloads new and changed files, removes deleted ones, then
 * saves product photos in the background. A recipe being cooked waits for a Sync after cooking.
 */
export async function syncContent(db: DbExecutor): Promise<SyncResult> {
  const remote = await fetchRemoteContent();
  const checkedAgain = readSetting(db, 'contentCheckVersion') === CONTENT_CHECK_VERSION;
  const held = new Set(readRecipePaths(db, readBusyRecipeIds(db)));
  const plan = planSync(remote.files, checkedAgain ? readContentRefs(db) : [], held);
  const results = await Promise.all(plan.download.map((file) => download(remote.commitSha, file)));
  const rows = results.flatMap((result) => ('row' in result ? [result.row] : []));
  const skipped = results.flatMap((result) => ('skipped' in result ? [result.skipped] : []));
  const syncedAt = new Date().toISOString();
  applyContentChanges(db, rows, plan.remove, syncedAt);
  for (const row of rows) {
    if (row.kind !== 'recipe') continue;
    clearCooking(db, row.data.id);
    void cancelTimerAlerts(row.data.id);
  }
  writeSetting(db, 'lastSyncedAt', syncedAt);
  if (held.size === 0) writeSetting(db, 'contentCheckVersion', CONTENT_CHECK_VERSION);
  void savePhotos(readProducts(db));
  return {
    recipesOnGitHub: remote.files.filter((file) => contentKindOf(file.path) === 'recipe').length,
    productsOnGitHub: remote.files.filter((file) => contentKindOf(file.path) === 'product').length,
    saved: rows.length,
    removed: plan.remove.length,
    skipped,
  };
}

async function download(commitSha: string, file: ContentFileRef): Promise<Downloaded> {
  const kind = contentKindOf(file.path);
  if (!kind) return { skipped: { path: file.path, reason: 'not a content file' } };
  const text = await fetchContentFile(commitSha, file.path);
  try {
    return { row: { ...file, kind, data: parseContentFile(kind, parseJson(text)) } };
  } catch (error) {
    if (error instanceof ContentError)
      return { skipped: { path: file.path, reason: error.message } };
    throw error;
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ContentError('not valid JSON');
  }
}

/** Where Sync is: running, or how the last run ended (undefined = no run yet). */
export type SyncStatus = {
  readonly running: boolean;
  readonly last?: { readonly result: SyncResult } | { readonly error: string };
};

/** Automatic syncs wait this long after the last one: GitHub allows 60 requests an hour without sign-in. */
const AUTO_SYNC_GAP_MS = 30_000;

let status: SyncStatus = { running: false };
let lastRunAt = 0;
const listeners = new Set<() => void>();

function setStatus(next: SyncStatus) {
  status = next;
  listeners.forEach((listener) => listener());
}

/** Runs Sync unless one is already running, and keeps the status for useSyncStatus. */
export async function runContentSync(db: DbExecutor): Promise<void> {
  if (status.running) return;
  lastRunAt = Date.now();
  setStatus({ ...status, running: true });
  try {
    setStatus({ running: false, last: { result: await syncContent(db) } });
  } catch (error) {
    if (!(error instanceof GitHubError)) {
      setStatus({ ...status, running: false });
      throw error;
    }
    setStatus({ running: false, last: { error: error.message } });
  }
}

/** Runs Sync unless one started less than 30 seconds ago (app opens, comes back, Profile opens). */
export function syncContentIfDue(db: DbExecutor): Promise<void> {
  if (Date.now() - lastRunAt < AUTO_SYNC_GAP_MS) return Promise.resolve();
  return runContentSync(db);
}

/** True when the last Sync failed or couldn't read a file: Leon should look at the Profile. */
export function contentNeedsAttention(current: SyncStatus): boolean {
  const last = current.last;
  if (!last) return false;
  return 'error' in last || last.result.skipped.length > 0;
}

/** The current Sync status, updating live. */
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(subscribe, () => status);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
