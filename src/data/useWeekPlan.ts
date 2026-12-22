import type { Recipe } from '@/core/content';
import { foodToBuy, mergeFood } from '@/core/kitchenCheck';
import { enoughForAll } from '@/core/shoppingList';
import { planWeek, stageOf } from '@/core/week';

import { useProductsById, useRecipes } from './contentRepository';
import { useDatabase } from './db';
import { useKitchenAnswers, useShoppingTicks } from './kitchenCheckRepository';
import { useProgress } from './progressRepository';
import { buyAgain, moveToReady, moveToShopping } from './weekRepository';

const idsOf = (recipes: readonly Recipe[]) => recipes.map((recipe) => recipe.id);

/** This week's recipes by how far each one is, what they still need, and the moves from step to step. Shared by This week, the kitchen check, the shopping list and cooking. */
export function useWeekPlan() {
  const db = useDatabase();
  const plan = planWeek(useRecipes(), useProgress());
  const products = useProductsById();
  const answers = useKitchenAnswers();
  const ticks = useShoppingTicks();

  const foodOf = (recipes: readonly Recipe[]) => mergeFood(recipes, products);
  const toBuy = (recipes: readonly Recipe[]) => foodToBuy(foodOf(recipes), answers.have);
  const makeReady = (recipes: readonly Recipe[], waiting: readonly Recipe[]) => {
    const keep = enoughForAll(recipes, waiting, products, answers.have);
    const keys = foodOf(recipes).map((item) => item.key);
    moveToReady(db, idsOf(recipes), keys, keep);
  };
  const without = (recipes: readonly Recipe[], left: readonly Recipe[]) =>
    recipes.filter((recipe) => !left.includes(recipe));

  return {
    plan,
    answers,
    ticks,
    stageOf: (recipeId: string) => stageOf(plan, recipeId),
    foodOf,
    /** Not at home before shopping; what's in the basket already is still in here. */
    toBuy,
    /** How many things aren't in the basket yet. */
    leftToBuy: (recipes: readonly Recipe[]) =>
      toBuy(recipes).filter((item) => !ticks.has(item.key)).length,
    /** In the basket, or at home and not used up. */
    isAtHome: (key: string) =>
      ticks.has(key) ||
      answers.have.has(key) ||
      (answers.bought.has(key) && answers.bought.get(key) !== 'used'),
    /** After the kitchen check: a recipe that has everything is ready to cook, the others go shopping. */
    finishCheck: (recipes: readonly Recipe[]) => {
      const ready = recipes.filter((recipe) => toBuy([recipe]).length === 0);
      const shop = without(recipes, ready);
      moveToShopping(db, idsOf(shop));
      makeReady(ready, [...without(plan.shop, ready), ...shop]);
    },
    finishShopping: (recipes: readonly Recipe[]) => makeReady(recipes, without(plan.shop, recipes)),
    /** Something turns out to be missing for a ready recipe. */
    buyAgain: (recipe: Recipe, missingKey: string) =>
      buyAgain(
        db,
        recipe.id,
        missingKey,
        foodOf([recipe]).map((item) => item.key),
      ),
  };
}
