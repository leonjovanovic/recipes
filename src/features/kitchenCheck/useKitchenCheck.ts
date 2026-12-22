import { router } from 'expo-router';
import { useState } from 'react';

import { boughtText } from '@/core/boughtText';
import {
  allToolsAnswered,
  foodToBuy,
  mergeFood,
  mergeTools,
  type BoughtAnswer,
  type ToolAnswer,
} from '@/core/kitchenCheck';
import { thisWeek } from '@/core/library';
import { recipeBadges } from '@/core/recipeBadges';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useDatabase } from '@/data/db';
import {
  resetFood,
  resetTools,
  setBoughtAnswer,
  setHave,
  setToolAnswer,
  useKitchenAnswers,
} from '@/data/kitchenCheckRepository';
import { useProgress } from '@/data/progressRepository';
import { useSetting } from '@/data/settingsRepository';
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
  const bought = food.filter((item) => answers.bought.has(item.key));
  const boughtAt = useSetting('boughtAt');
  const [openedAt] = useState(() => Date.now());
  const toolsDone = allToolsAnswered(tools, answers.tools);
  const [step, setStep] = useState<KitchenStep>('tools');

  const onFood = step === 'food';
  useHardwareBack(onFood, () => setStep('tools'));

  return {
    recipes,
    badges: recipeBadges(recipes),
    tools,
    unanswered: tools.filter((tool) => !answers.tools.has(tool.key)).length,
    food,
    /** From the last shopping: asked first, each needs an answer. */
    bought,
    otherFood: food.filter((item) => !answers.bought.has(item.key)),
    boughtHeading: boughtText(boughtAt ?? undefined, openedAt),
    boughtAnswers: answers.bought,
    boughtUnanswered: bought.filter((item) => !answers.bought.get(item.key)).length,
    toBuy: foodToBuy(food, answers.have),
    toolAnswers: answers.tools,
    have: answers.have,
    toolsDone,
    step,
    setStep,
    /** Ingredients → Kitchenware → the screen before. */
    goBack: () => (onFood ? setStep('tools') : goBackOrHome()),
    answerTool: (key: string, answer: ToolAnswer) => setToolAnswer(db, key, answer),
    answerBought: (key: string, answer: BoughtAnswer) => setBoughtAnswer(db, key, answer),
    toggleHave: (key: string) => setHave(db, key, !answers.have.has(key)),
    finish: () => {
      setWeekStage(db, 'shopping');
      router.dismissTo('/shopping-list');
    },
    /** Answers on the open page that Reset would clear. */
    resetCount: onFood
      ? food.filter((item) => answers.have.has(item.key) || answers.bought.get(item.key)).length
      : tools.filter((tool) => answers.tools.has(tool.key)).length,
    reset: () => (onFood ? resetFood(db) : resetTools(db)),
  };
}

/** Everything the kitchen check shows and does. */
export type KitchenCheck = ReturnType<typeof useKitchenCheck>;
