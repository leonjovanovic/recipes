import { useKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

import { planTimerAlerts, type TimerAlertPlan } from '@/core/timerAlerts';
import { syncTimerAlerts } from '@/data/timerNotifications';

import type { CookSession } from './useCookSession';

/**
 * While cooking mode is open: keeps the screen on, and keeps the phone's timer alerts in step with
 * the running timers (they still ring when the phone is locked or the app is closed).
 */
export function useTimerAlerts(session: CookSession | undefined) {
  useKeepAwake();
  const recipeId = session?.recipe.id;
  const planKey = session
    ? JSON.stringify(planTimerAlerts(session.recipe, session.planned, session.state, session.now))
    : undefined;
  useEffect(() => {
    if (recipeId && planKey) void syncTimerAlerts(recipeId, JSON.parse(planKey) as TimerAlertPlan);
  }, [recipeId, planKey]);
}
