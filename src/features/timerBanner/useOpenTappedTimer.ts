import { router, usePathname, useRootNavigationState } from 'expo-router';
import { useEffect, useRef } from 'react';

import { onTimerAlertTapped } from '@/data/timerNotifications';

/** Opens the recipe's cooking screen when Leon taps its timer notification, unless it's already in front. */
export function useOpenTappedTimer() {
  const navigationReady = useRootNavigationState()?.key !== undefined;
  const pathname = usePathname();
  const latestPath = useRef(pathname);
  useEffect(() => {
    latestPath.current = pathname;
  }, [pathname]);
  useEffect(() => {
    if (!navigationReady) return undefined;
    return onTimerAlertTapped((id) => {
      if (latestPath.current === `/cook/${id}`) return;
      router.push({ pathname: '/cook/[id]', params: { id } });
    });
  }, [navigationReady]);
}
