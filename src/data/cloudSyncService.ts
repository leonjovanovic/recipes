import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { useSyncExternalStore } from 'react';

import {
  decideSync,
  isEmptyProgress,
  type CloudAccount,
  type CloudState,
  type LastSync,
  type ProgressSummary,
} from '@/core/cloudSync';

import {
  BackupTooNewError,
  backupComparisonText,
  createBackup,
  parseBackup,
  restoreBackup,
  summarizeBackup,
  type BackupFile,
} from './backup';
import type { Database } from './db';
import {
  CloudRequestError,
  downloadGistBackup,
  findBackupGistId,
  readGistVersion,
  uploadGistBackup,
} from './gistBackup';
import { signInWithGitHub } from './githubAuth';
import { deleteCloudToken, readCloudToken, saveCloudToken } from './secrets';
import { readSetting, writeSetting } from './settingsRepository';

/** Where the cloud backup stands, as the Profile and the profile button show it. */
export type CloudStatus =
  | { kind: 'signedOut' }
  | { kind: 'checking' }
  | { kind: 'synced'; at: string; summary: ProgressSummary }
  | { kind: 'notSynced'; lastSyncAt: string | null }
  | { kind: 'offline'; lastSyncAt: string | null }
  | { kind: 'choose'; phone: ProgressSummary; cloud: ProgressSummary }
  | { kind: 'loginExpired' }
  | { kind: 'needsUpdate' };

/** The cloud status plus whether the "pick a side" popup should show now. */
export type CloudSyncState = { status: CloudStatus; showChoice: boolean };

type PendingCloud = { gistId: string; version: string; backup: BackupFile };
type PhoneSnapshot = { backup: BackupFile; contentHash: string; summary: ProgressSummary };

let state: CloudSyncState = { status: { kind: 'checking' }, showChoice: false };
let pendingCloud: PendingCloud | null = null;
let running: Promise<void> | null = null;
let runAgain = false;
const listeners = new Set<() => void>();

/** The cloud sync state. Updates by itself. */
export function useCloudSync(): CloudSyncState {
  return useSyncExternalStore(subscribe, () => state);
}

/** True when the backup needs Leon: off, not backed up, waiting, login expired or a side to pick. */
export function needsAttention(status: CloudStatus): boolean {
  return status.kind !== 'synced' && status.kind !== 'checking';
}

/**
 * Compares the phone with the cloud backup and uploads when that's safe; asks (popup) when the
 * cloud has progress the phone doesn't know. One run at a time. Same rules as Spanish and workout.
 */
export function syncCloud(db: Database): Promise<void> {
  if (running) {
    runAgain = true;
    return running;
  }
  running = (async () => {
    do {
      runAgain = false;
      await runSync(db);
    } while (runAgain);
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Backs up right after something worth keeping (a verdict, a note) without waiting for it; the Profile shows how it went. */
export function backUpInBackground(db: Database) {
  void syncCloud(db).catch(() => undefined);
}

/** Opens GitHub's sign-in page; on success remembers the account and syncs. False if cancelled. */
export async function signInToCloud(db: Database): Promise<boolean> {
  const login = await signInWithGitHub();
  if (!login) return false;
  await saveCloudToken(login.token);
  writeSetting(db, 'cloudAccount', { login: login.login, gistId: null, lastSync: null });
  await syncCloud(db);
  return true;
}

/** Forgets the GitHub account on this phone. Progress on the phone and in the cloud stays. */
export async function signOutOfCloud(db: Database): Promise<void> {
  writeSetting(db, 'cloudAccount', null);
  await deleteCloudToken();
  pendingCloud = null;
  setState({ kind: 'signedOut' }, false);
}

/** Replaces this phone's progress with the cloud backup the last check found. */
export async function restoreFromCloud(db: Database): Promise<void> {
  const pending = pendingCloud;
  if (!pending) return;
  restoreBackup(db, pending.backup);
  const phone = await snapshotPhone(db);
  rememberSync(db, pending, phone);
  pendingCloud = null;
  setState({ kind: 'synced', at: new Date().toISOString(), summary: phone.summary }, false);
}

/** Replaces the cloud backup with this phone's progress. */
export async function replaceCloudWithPhone(db: Database): Promise<void> {
  const account = readSetting(db, 'cloudAccount');
  if (!account) return;
  setState({ kind: 'checking' }, false);
  const phone = await snapshotPhone(db);
  try {
    await uploadPhone(db, await readCloudToken(), pendingCloud?.gistId ?? account.gistId, phone);
    pendingCloud = null;
  } catch (error) {
    setState(statusForError(error, account.lastSync), false);
  }
}

/** Hides the "pick a side" popup until the next check. Nothing syncs until a side is picked. */
export function decideLater() {
  setState(state.status, false);
}

/** Shows the "pick a side" popup again (from the Profile). */
export function showSyncChoice() {
  if (state.status.kind === 'choose') setState(state.status, true);
}

async function runSync(db: Database) {
  const account = readSetting(db, 'cloudAccount');
  if (!account) return setState({ kind: 'signedOut' }, false);
  const token = await readCloudToken();
  if (!token) return setState({ kind: 'loginExpired' }, false);
  const phone = await snapshotPhone(db);
  try {
    await compareAndSync(db, token, account, phone);
  } catch (error) {
    setState(statusForError(error, account.lastSync), false);
  }
}

async function compareAndSync(
  db: Database,
  token: string,
  account: CloudAccount,
  phone: PhoneSnapshot,
) {
  const gistId = account.gistId ?? (await findBackupGistId(token));
  const version = gistId ? await readGistVersion(token, gistId) : null;
  const cloud = gistId && version ? await readCloud(token, gistId, version, account) : null;
  const cloudState: CloudState = cloud?.state ?? { kind: 'none' };
  const decision = decideSync(
    { contentHash: phone.contentHash, isEmpty: isEmptyProgress(phone.summary) },
    cloudState,
    account.lastSync,
  );
  switch (decision) {
    case 'synced':
      return setState(
        {
          kind: 'synced',
          at: account.lastSync?.at ?? new Date().toISOString(),
          summary: phone.summary,
        },
        false,
      );
    case 'upload':
      return uploadPhone(db, token, gistId && version ? gistId : null, phone);
    case 'markSynced':
    case 'askRestore':
    case 'askChoose': {
      if (!cloud?.pending) return;
      if (decision === 'markSynced') {
        rememberSync(db, cloud.pending, phone);
        return setState(
          { kind: 'synced', at: new Date().toISOString(), summary: phone.summary },
          false,
        );
      }
      pendingCloud = cloud.pending;
      const cloudSummary = summarizeBackup(cloud.pending.backup);
      return setState({ kind: 'choose', phone: phone.summary, cloud: cloudSummary }, true);
    }
  }
}

async function readCloud(
  token: string,
  gistId: string,
  version: string,
  account: CloudAccount,
): Promise<{ state: CloudState; pending?: PendingCloud }> {
  if (version === account.lastSync?.version) return { state: { kind: 'unchanged' } };
  const download = await downloadGistBackup(token, gistId);
  if (download.text === null) return { state: { kind: 'none' } };
  const backup = parseBackup(download.text);
  return {
    state: { kind: 'changed', contentHash: await hashBackup(backup) },
    pending: { gistId, version: download.version, backup },
  };
}

async function uploadPhone(
  db: Database,
  token: string,
  gistId: string | null,
  phone: PhoneSnapshot,
) {
  const saved = await uploadGistBackup(token, gistId, JSON.stringify(phone.backup));
  rememberSync(db, saved, phone);
  setState({ kind: 'synced', at: new Date().toISOString(), summary: phone.summary }, false);
}

function rememberSync(
  db: Database,
  saved: { gistId: string; version: string },
  phone: PhoneSnapshot,
) {
  const account = readSetting(db, 'cloudAccount');
  if (!account) return;
  const lastSync: LastSync = {
    version: saved.version,
    contentHash: phone.contentHash,
    at: new Date().toISOString(),
  };
  writeSetting(db, 'cloudAccount', { ...account, gistId: saved.gistId, lastSync });
}

async function snapshotPhone(db: Database): Promise<PhoneSnapshot> {
  const backup = createBackup(db);
  return {
    backup,
    contentHash: await hashBackup(backup),
    summary: summarizeBackup(backup),
  };
}

function hashBackup(backup: BackupFile): Promise<string> {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, backupComparisonText(backup));
}

function statusForError(error: unknown, lastSync: LastSync | null): CloudStatus {
  if (error instanceof BackupTooNewError) return { kind: 'needsUpdate' };
  const lastSyncAt = lastSync?.at ?? null;
  if (error instanceof CloudRequestError && error.reason === 'offline') {
    return { kind: 'offline', lastSyncAt };
  }
  if (error instanceof CloudRequestError && error.reason === 'signedOut') {
    return { kind: 'loginExpired' };
  }
  return { kind: 'notSynced', lastSyncAt };
}

function setState(status: CloudStatus, showChoice: boolean) {
  state = { status, showChoice };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
