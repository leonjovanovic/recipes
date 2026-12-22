import { useEffect, useState } from 'react';

import { timeLeft } from '@/core/cooking';
import { useCookState } from '@/data/cookRepository';
import { useCookRecipe } from '@/data/packMinutesRepository';
import {
  onTimerAlertWhileOpen,
  askForTimerNotifications,
  type RangAlert,
} from '@/data/timerNotifications';
import { TimerBanner } from '@/ui/TimerBanner';
import { useNow } from '@/ui/useNow';

import { useOpenTappedTimer } from './useOpenTappedTimer';

/** Shows the timer banner on any screen when a timer alert rings while the app is open; a tapped notification opens its recipe. Asks for the permission when the app opens. */
export function TimerBannerHost() {
  const [alert, setAlert] = useState<RangAlert | null>(null);
  useOpenTappedTimer();
  useEffect(() => {
    void askForTimerNotifications().catch((error: unknown) =>
      console.warn('Asking for notifications failed:', error),
    );
    return onTimerAlertWhileOpen(setAlert);
  }, []);
  if (!alert) return null;
  return (
    <OpenBanner
      key={`${alert.recipeId}|${alert.stepIndex}`}
      alert={alert}
      onClose={() => setAlert(null)}
    />
  );
}

/**
 * The banner for one alert. Closes by itself once the timer is ticked or given more time. The recipe
 * and its timers load a moment after the banner opens; until then it stays open.
 */
function OpenBanner({ alert, onClose }: { alert: RangAlert; onClose: () => void }) {
  const step = useCookRecipe(alert.recipeId)?.steps[alert.stepIndex];
  const own = useCookState(alert.recipeId).get(alert.stepIndex);
  const now = useNow();
  const answered =
    step !== undefined &&
    own !== undefined &&
    (own.doneAt !== undefined || (timeLeft(step, own, now) ?? 0) > 0);
  useEffect(() => {
    if (answered) onClose();
  }, [answered, onClose]);
  return <TimerBanner title={alert.title} body={alert.body} onClose={onClose} />;
}
