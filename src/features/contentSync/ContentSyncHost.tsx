import { useEffect } from 'react';
import { AppState } from 'react-native';

import { syncContentIfDue } from '@/data/contentSync';
import { useDatabase } from '@/data/db';

/** Brings new recipes and products from GitHub when the app opens or comes back to the front. */
export function ContentSyncHost() {
  const db = useDatabase();
  useEffect(() => {
    const sync = () =>
      syncContentIfDue(db).catch((error: unknown) => console.warn('Recipe sync failed:', error));
    void sync();
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') void sync();
    });
    return () => subscription.remove();
  }, [db]);
  return null;
}
