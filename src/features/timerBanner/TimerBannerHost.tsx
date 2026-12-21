import { useEffect, useState } from 'react';

import { timeLeft } from '@/core/cooking';
import { useRecipes } from '@/data/contentRepository';
import { useCookState } from '@/data/cookRepository';
import {
  onTimerAlertWhileOpen,
  setUpTimerNotifications,
  type RangAlert,
} from '@/data/timerNotifications';
import { TimerBanner } from '@/ui/TimerBanner';
import { useNow } from '@/ui/useNow';

/** Shows the timer banner on any screen when a timer alert rings while the app is open. */
export function TimerBannerHost() {
  const [alert, setAlert] = useState<RangAlert | null>(null);
  useEffect(() => {
    void setUpTimerNotifications();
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

/** The banner for one alert. Closes by itself once the timer is ticked, given more time or stopped. */
function OpenBanner({ alert, onClose }: { alert: RangAlert; onClose: () => void }) {
  const step = useRecipes().find((recipe) => recipe.id === alert.recipeId)?.steps[alert.stepIndex];
  const own = useCookState(alert.recipeId).get(alert.stepIndex);
  const now = useNow();
  const stillUp =
    step !== undefined && own?.doneAt === undefined && (timeLeft(step, own, now) ?? 1) <= 0;
  useEffect(() => {
    if (!stillUp) onClose();
  }, [stillUp, onClose]);
  return <TimerBanner title={alert.title} body={alert.body} onClose={onClose} />;
}
