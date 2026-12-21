import { needsAttention, useCloudSync } from './cloudSyncService';
import { contentNeedsAttention, useSyncStatus } from './contentSync';

/** True when the backup or the recipe sync needs Leon (shown as a dot on the profile button). */
export function useNeedsAttention(): boolean {
  const { status } = useCloudSync();
  const contentStatus = useSyncStatus();
  return needsAttention(status) || contentNeedsAttention(contentStatus);
}
