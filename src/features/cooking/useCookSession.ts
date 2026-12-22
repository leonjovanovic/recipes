import { router } from 'expo-router';

import {
  activeSteps,
  allStepsDone,
  currentStep,
  planCooking,
  stepsByPhase,
  upcomingSteps,
  finishTime,
  type PlannedStep,
} from '@/core/cooking';
import { mergeTools } from '@/core/kitchenCheck';
import type { PackMinutes } from '@/core/content';
import type { Verdict } from '@/core/library';
import { packMinutesOf } from '@/core/packMinutes';
import {
  addMinute,
  removeMinute,
  finishRecipe,
  finishStep,
  jumpTo,
  resetStep,
  setCookTick,
  skipTimedStep,
  FINISHED_TICK,
  STARTED_TICK,
  startStep,
  startTimer,
  stopCooking,
  togglePause,
  undoStep,
  useCookState,
  useCookTicks,
} from '@/data/cookRepository';
import { backUpInBackground } from '@/data/cloudSyncService';
import { useDatabase } from '@/data/db';
import { useOtherCooking } from '@/data/useOtherCooking';
import { useKitchenAnswers } from '@/data/kitchenCheckRepository';
import { setPackMinutes, useCookRecipe, usePackMinutes } from '@/data/packMinutesRepository';
import { askForTimerNotifications, cancelTimerAlerts } from '@/data/timerNotifications';
import { stepPage } from '@/ui/navigation';
import { useNow } from '@/ui/useNow';

/** Which of the three cooking screens to show. */
export type CookView = 'prep' | 'cook' | 'finish';

/** Everything the cooking screens need for one recipe, ticking every second. */
export function useCookSession(recipeId: string) {
  const db = useDatabase();
  const recipe = useCookRecipe(recipeId);
  const packMinutes = usePackMinutes();
  const state = useCookState(recipeId);
  const ticks = useCookTicks(recipeId);
  const answers = useKitchenAnswers();
  const other = useOtherCooking(recipeId);
  const now = useNow();
  if (!recipe) return undefined;

  const phases = stepsByPhase(recipe);
  const started = ticks.has(STARTED_TICK);
  const planned = planCooking(recipe, state, now, started);
  const current = currentStep(planned);
  const allDone = allStepsDone(recipe, state);
  const view: CookView = !started ? 'prep' : ticks.has(FINISHED_TICK) ? 'finish' : 'cook';
  const washTools = mergeTools([recipe]).filter((tool) => answers.tools.get(tool.key) === 'wash');
  const firstStart = Math.min(
    ...[...state.values()].map((own) => own.startedAt ?? own.doneAt ?? now),
    now,
  );

  return {
    recipe,
    /** Another recipe that is still being cooked: only one at a time. */
    other,
    openOther: () => other && router.replace(stepPage('cook', other.id)),
    view,
    allDone,
    now,
    state,
    planned,
    phases,
    current,
    timers: activeSteps(planned, state),
    upcoming: upcomingSteps(planned, planned.length),
    finishAt: finishTime(planned),
    stepNumber: current ? current.index + 1 : recipe.steps.length,
    stepCount: recipe.steps.length,
    cookedMinutes: Math.max(1, Math.round((now - firstStart) / 60_000)),
    washTools,
    ticks,
    packMinutes: (pack: PackMinutes) => packMinutesOf(recipe, pack, packMinutes),
    setPackMinutes: (pack: PackMinutes, minutes: number) =>
      setPackMinutes(db, pack.product, minutes),
    toggleTick: (key: string) => setCookTick(db, recipe.id, key, !ticks.has(key)),
    togglePrepStep: (index: number) => {
      const own = state.get(index);
      const ticked = own?.doneAt !== undefined || own?.startedAt !== undefined;
      if (ticked) resetStep(db, recipe.id, index);
      else if (recipe.steps[index].handsOff) {
        void askForTimerNotifications();
        startStep(db, recipe.id, index, now);
      } else finishStep(db, recipe.id, index, own, now);
    },
    doneCooking: () => setCookTick(db, recipe.id, FINISHED_TICK, true),
    startCooking: () => {
      void askForTimerNotifications();
      setCookTick(db, recipe.id, STARTED_TICK, true);
    },
    start: (entry: PlannedStep) => startStep(db, recipe.id, entry.index, now),
    startTimer: (entry: PlannedStep) => {
      if (entry.step.timerOptional)
        startTimer(db, recipe.id, entry.index, state.get(entry.index), now);
      else startStep(db, recipe.id, entry.index, now);
    },
    done: (entry: PlannedStep) =>
      finishStep(db, recipe.id, entry.index, state.get(entry.index), now),
    alreadyDone: (entry: PlannedStep) => skipTimedStep(db, recipe.id, entry.index, now),
    undo: (entry: PlannedStep) => undoStep(db, recipe, entry.index, state.get(entry.index)),
    pause: (entry: PlannedStep) =>
      togglePause(db, recipe, entry.index, state.get(entry.index) ?? {}, now),
    plusMinute: (entry: PlannedStep) =>
      addMinute(db, recipe, entry.index, state.get(entry.index) ?? {}, now),
    minusMinute: (entry: PlannedStep) =>
      removeMinute(db, recipe, entry.index, state.get(entry.index) ?? {}, now),
    jump: (entry: PlannedStep) => jumpTo(db, recipe, entry.index, state, now),
    finish: (verdict: Verdict, note: string) => {
      finishRecipe(db, recipe.id, verdict, note);
      void cancelTimerAlerts(recipe.id);
      backUpInBackground(db);
      router.dismissTo('/');
    },
    stop: (notAgain: boolean, note: string) => {
      stopCooking(db, recipe.id, notAgain, note);
      void cancelTimerAlerts(recipe.id);
      if (notAgain) backUpInBackground(db);
      router.dismissTo('/');
    },
  };
}

/** The cooking session, once the recipe is found. */
export type CookSession = NonNullable<ReturnType<typeof useCookSession>>;
