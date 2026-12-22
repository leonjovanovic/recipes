import { router } from 'expo-router';
import { useState } from 'react';

import { boughtText } from '@/core/boughtText';
import {
  allToolsAnswered,
  mergeTools,
  type BoughtAnswer,
  type ToolAnswer,
} from '@/core/kitchenCheck';
import { recipeBadges } from '@/core/recipeBadges';
import { recipeTimeline } from '@/core/recipeTimeline';
import { useDatabase } from '@/data/db';
import {
  resetAnswers,
  setBoughtAnswer,
  setHave,
  setToolAnswer,
} from '@/data/kitchenCheckRepository';
import { useSetting } from '@/data/settingsRepository';
import { useWeekPlan } from '@/data/useWeekPlan';
import { stepPage } from '@/ui/navigation';
import { useHardwareBack } from '@/ui/useHardwareBack';

/** The two parts of the kitchen check. */
export type KitchenStep = 'tools' | 'food';

/** Kitchen check of one recipe, or of all recipes that still need one: kitchenware, then ingredients. One recipe goes on to its shopping list, several back to This week. */
export function useKitchenCheck(recipeId?: string) {
  const db = useDatabase();
  const week = useWeekPlan();
  const { plan, answers } = week;
  const only = [...plan.check, ...plan.shop, ...plan.ready].find(
    (recipe) => recipe.id === recipeId,
  );
  const recipes = recipeId === undefined ? plan.check : only ? [only] : [];
  const tools = mergeTools(recipes);
  const food = week.foodOf(recipes);
  const bought = food.filter((item) => answers.bought.has(item.key));
  const boughtAt = useSetting('boughtAt');
  const [openedAt] = useState(() => Date.now());
  const toolsDone = allToolsAnswered(tools, answers.tools);
  const [step, setStep] = useState<KitchenStep>('tools');

  const onFood = step === 'food';
  useHardwareBack(onFood, () => setStep('tools'));

  const toBuy = week.toBuy(recipes);
  const answeredTools = tools.filter((tool) => answers.tools.has(tool.key)).length;
  const progress = onFood
    ? `${food.length - toBuy.length} of ${food.length}`
    : `${answeredTools} of ${tools.length}`;

  return {
    /** Set when the page is about one recipe. */
    only,
    recipes,
    badges: recipeBadges(recipes),
    tools,
    unanswered: tools.length - answeredTools,
    food,
    /** From the last shopping: asked first, each needs an answer. */
    bought,
    otherFood: food.filter((item) => !answers.bought.has(item.key)),
    boughtHeading: boughtText(boughtAt ?? undefined, openedAt),
    boughtAnswers: answers.bought,
    boughtUnanswered: bought.filter((item) => !answers.bought.get(item.key)).length,
    toBuy,
    /** Everything is at home, so shopping is skipped. */
    nothingToBuy: toBuy.length === 0,
    timeline:
      only &&
      recipeTimeline(
        week.stageOf(only.id) ?? 'check',
        { step: 'check', word: progress },
        week.leftToBuy(recipes),
      ),
    toolAnswers: answers.tools,
    have: answers.have,
    toolsDone,
    step,
    setStep,
    answerTool: (key: string, answer: ToolAnswer) => setToolAnswer(db, key, answer),
    answerBought: (key: string, answer: BoughtAnswer) => setBoughtAnswer(db, key, answer),
    toggleHave: (key: string) => setHave(db, key, !answers.have.has(key)),
    finish: () => {
      week.finishCheck(recipes);
      if (only && toBuy.length > 0) router.replace(stepPage('shop', only.id));
      else router.dismissTo('/');
    },
    /** Answers on the open page that Reset would clear. */
    resetCount: onFood
      ? food.filter((item) => answers.have.has(item.key) || answers.bought.get(item.key)).length
      : tools.filter((tool) => answers.tools.has(tool.key)).length,
    reset: () =>
      resetAnswers(
        db,
        (onFood ? food : tools).map((item) => item.key),
      ),
  };
}

/** Everything the kitchen check shows and does. */
export type KitchenCheck = ReturnType<typeof useKitchenCheck>;
