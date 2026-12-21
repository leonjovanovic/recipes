/** What the phone remembers about its last sync: the cloud version and the phone's content then. */
export type LastSync = { version: string; contentHash: string; at: string };

/** The GitHub account this phone syncs with, its backup gist and the last sync. */
export type CloudAccount = {
  login: string;
  gistId: string | null;
  lastSync: LastSync | null;
};

/** Where the cloud backup stands compared with the last sync. */
export type CloudState =
  { kind: 'none' } | { kind: 'unchanged' } | { kind: 'changed'; contentHash: string };

/** The phone's side of a sync: its content and whether it holds any progress. */
export type PhoneState = { contentHash: string; isEmpty: boolean };

/**
 * What a sync does: nothing (synced), upload the phone, remember that both are already equal
 * (markSynced), or ask (phone empty → restore; otherwise pick a side).
 */
export type SyncDecision = 'synced' | 'upload' | 'markSynced' | 'askRestore' | 'askChoose';

/** How much one side holds: recipes with a verdict, notes, and recipes in This week. */
export type ProgressSummary = { verdictCount: number; noteCount: number; weekCount: number };

/**
 * Decides what a sync does, from the phone, the cloud and the last sync. Never merges.
 * Same rules as the Spanish and workout apps.
 */
export function decideSync(
  phone: PhoneState,
  cloud: CloudState,
  lastSync: LastSync | null,
): SyncDecision {
  switch (cloud.kind) {
    case 'none':
      return 'upload';
    case 'unchanged':
      return lastSync?.contentHash === phone.contentHash ? 'synced' : 'upload';
    case 'changed':
      if (cloud.contentHash === phone.contentHash) return 'markSynced';
      // A new version id but the same content this phone uploaded last: nobody else changed it.
      if (cloud.contentHash === lastSync?.contentHash) return 'upload';
      return phone.isEmpty ? 'askRestore' : 'askChoose';
  }
}

/** Counts verdicts given (not "to try"), notes, and recipes picked for this week. */
export function summarizeProgress(
  progress: readonly { verdict: string; pickedAt: string | null }[],
  noteCount: number,
): ProgressSummary {
  return {
    verdictCount: progress.filter((row) => row.verdict !== 'to-try').length,
    noteCount,
    weekCount: progress.filter((row) => row.pickedAt !== null).length,
  };
}

/** True when a side holds nothing worth keeping. */
export function isEmptyProgress(summary: ProgressSummary): boolean {
  return summary.verdictCount === 0 && summary.noteCount === 0 && summary.weekCount === 0;
}

/** "3 verdicts · 1 note · This week: 2 recipes", or "Nothing saved yet". */
export function summaryText(summary: ProgressSummary): string {
  if (isEmptyProgress(summary)) return 'Nothing saved yet';
  const count = (value: number, word: string) => `${value} ${word}${value === 1 ? '' : 's'}`;
  return [
    count(summary.verdictCount, 'verdict'),
    count(summary.noteCount, 'note'),
    `This week: ${count(summary.weekCount, 'recipe')}`,
  ].join(' · ');
}
