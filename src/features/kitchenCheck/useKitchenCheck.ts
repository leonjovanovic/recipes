import { router } from 'expo-router';
import { useState } from 'react';

import {
  allToolsAnswered,
  foodToBuy,
  mergeFood,
  mergeTools,
  type ToolAnswer,
} from '@/core/kitchenCheck';
import { thisWeek } from '@/core/library';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useDatabase } from '@/data/db';
import {
  clearKitchenCheck,
  setHave,
  setToolAnswer,
  useKitchenAnswers,
} from '@/data/kitchenCheckRepository';
import { useProgress } from '@/data/progressRepository';
import { useWeekPicks } from '@/data/useWeekPicks';
import { setWeekStage } from '@/data/weekRepository';
import { goBackOrHome } from '@/ui/navigation';
import { useHardwareBack } from '@/ui/useHardwareBack';

/** The two parts of the kitchen check. */
export type KitchenStep = 'tools' | 'food';

/** Kitchen check for this week's recipes: kitchenware, then ingredients; then on to the shopping list. */
export function useKitchenCheck() {
  const db = useDatabase();
  const recipes = thisWeek(useRecipes(), useProgress());
  const products = useProductsById();
  const answers = useKitchenAnswers();
  const tools = mergeTools(recipes);
  const food = mergeFood(recipes, products);
  const toolsDone = allToolsAnswered(tools, answers.tools);
  const [step, setStep] = useState<KitchenStep>('tools');

  const picks = useWeekPicks();
  const onFood = step === 'food';
  useHardwareBack(onFood, () => setStep('tools'));

  return {
    recipes,
    tools,
    unanswered: tools.filter((tool) => !answers.tools.has(tool.key)).length,
    food,
    toBuy: foodToBuy(food, answers.have),
    toolAnswers: answers.tools,
    have: answers.have,
    toolsDone,
    step,
    setStep,
    /** Ingredients → Kitchenware → the screen before. */
    goBack: () => (onFood ? setStep('tools') : goBackOrHome()),
    answerTool: (key: string, answer: ToolAnswer) => setToolAnswer(db, key, answer),
    toggleHave: (key: string) => setHave(db, key, !answers.have.has(key)),
    dropRecipe: picks.takeOut,
    takeOutDialog: picks.dialog,
    finish: () => {
      setWeekStage(db, 'shopping');
      router.dismissTo('/shopping-list');
    },
    startOver: () => {
      clearKitchenCheck(db);
      setStep('tools');
    },
  };
}
