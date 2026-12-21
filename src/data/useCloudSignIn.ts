import { useState } from 'react';

import { signInToCloud } from './cloudSyncService';
import { useDatabase } from './db';

/** Sign in with GitHub for the cloud backup: busy while GitHub's page is open, failed if it didn't work. */
export function useCloudSignIn() {
  const db = useDatabase();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signIn() {
    setBusy(true);
    setFailed(false);
    try {
      await signInToCloud(db);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return { busy, failed, signIn };
}
