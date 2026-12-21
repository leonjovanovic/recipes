import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncCloud, useCloudSync } from '@/data/cloudSyncService';
import { useDatabase } from '@/data/db';

import { SyncChoiceDialog } from './SyncChoiceDialog';

/** Keeps the cloud backup in sync (app opens or comes back to the front) and shows the "pick a side" popup over any screen. */
export function CloudSyncHost() {
  const db = useDatabase();
  const { status, showChoice } = useCloudSync();

  useEffect(() => {
    const sync = () => syncCloud(db).catch(() => undefined);
    void sync();
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') void sync();
    });
    return () => subscription.remove();
  }, [db]);

  return status.kind === 'choose' ? (
    <SyncChoiceDialog visible={showChoice} phone={status.phone} cloud={status.cloud} />
  ) : null;
}
