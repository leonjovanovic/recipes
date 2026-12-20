import { useState } from 'react';

import type { Recipe } from '@/core/content';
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
import { setPicked, useProgress } from '@/data/progressRepository';

/** The three parts of the kitchen check. */
export type KitchenStep = 'tools' | 'food' | 'toBuy';

/** Kitchen check for this week's recipes: kitchenware, then ingredients, then what's left to buy. */
export function useKitchenCheck() {
  const db = useDatabase();
  const recipes = thisWeek(useRecipes(), useProgress());
  const products = useProductsById();
  const answers = useKitchenAnswers();
  const tools = mergeTools(recipes);
  const food = mergeFood(recipes, products);
  const toolsDone = allToolsAnswered(tools, answers.tools);
  const [chosenStep, setStep] = useState<KitchenStep | null>(null);
  const step: KitchenStep = chosenStep ?? (toolsDone ? 'food' : 'tools');

  return {
    recipes,
    tools,
    food,
    toBuy: foodToBuy(food, answers.have),
    toolAnswers: answers.tools,
    have: answers.have,
    toolsDone,
    step,
    setStep,
    answerTool: (key: string, answer: ToolAnswer) => setToolAnswer(db, key, answer),
    toggleHave: (key: string) => setHave(db, key, !answers.have.has(key)),
    dropRecipe: (recipe: Recipe) => setPicked(db, recipe.id, false),
    startOver: () => {
      clearKitchenCheck(db);
      setStep('tools');
    },
  };
}
