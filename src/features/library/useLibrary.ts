import { useEffect } from 'react';

import { useRecipes } from '@/data/contentRepository';
import { runContentSync, useSyncStatus, type SyncStatus } from '@/data/contentSync';
import { useDatabase } from '@/data/db';
import { useSetting } from '@/data/settingsRepository';

/** A message under the recipe list: GitHub couldn't be reached, or files were skipped. */
export type SyncNotice = { readonly tone: 'warn' | 'error'; readonly text: string };

/** Recipes on the phone plus Sync: runs once when the screen opens, and again on demand. */
export function useLibrary() {
  const db = useDatabase();
  const recipes = useRecipes();
  const lastSyncedAt = useSetting('lastSyncedAt');
  const status = useSyncStatus();

  useEffect(() => {
    void runContentSync(db);
  }, [db]);

  return {
    recipes,
    lastSyncedAt,
    syncing: status.running,
    notice: noticeFor(status),
    sync: () => void runContentSync(db),
  };
}

function noticeFor(status: SyncStatus): SyncNotice | null {
  if (!status.last) return null;
  if ('error' in status.last) {
    return { tone: 'error', text: `${status.last.error} Showing the recipes saved on this phone.` };
  }
  const { skipped } = status.last.result;
  if (skipped.length === 0) return null;
  const lines = skipped.map((file) => `${file.path}: ${file.reason}`);
  const count = skipped.length === 1 ? '1 file' : `${skipped.length} files`;
  return { tone: 'warn', text: `${count} couldn't be read:\n${lines.join('\n')}` };
}
