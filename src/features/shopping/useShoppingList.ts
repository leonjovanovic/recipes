import { router } from 'expo-router';
import { useState } from 'react';

import type { Recipe } from '@/core/content';
import { recipeTimeline } from '@/core/recipeTimeline';
import { groupByStore, shoppingItems, totalEuro } from '@/core/shoppingList';
import { useDatabase } from '@/data/db';
import { setAtHome, setTicked } from '@/data/kitchenCheckRepository';
import { useWeekPlan } from '@/data/useWeekPlan';
import { stepPage } from '@/ui/navigation';

/**
 * What to buy, by store and aisle: for one recipe, or for all recipes whose kitchen check is done.
 * A recipe that's ready to cook has everything it needs ticked; unticking something puts it
 * back on the shopping list.
 */
export function useShoppingList(recipeId?: string) {
  const db = useDatabase();
  const week = useWeekPlan();
  const { plan, ticks } = week;
  const only = [...plan.shop, ...plan.ready].find((recipe) => recipe.id === recipeId);
  const recipes = recipeId === undefined ? plan.shop : only ? [only] : [];
  const ready = only !== undefined && plan.ready.includes(only);

  const [filter, setFilter] = useState<Recipe | undefined>(undefined);
  const shown = filter && recipes.includes(filter) ? filter : undefined;
  const food = ready ? week.foodOf(recipes) : week.toBuy(recipes);
  const items = shoppingItems(food, shown);
  const isTicked = ready ? week.isAtHome : (key: string) => ticks.has(key);
  const unticked = shoppingItems(food).filter((item) => !isTicked(item.key));

  return {
    /** Set when the page is about one recipe. */
    only,
    /** That recipe has everything: the list is only here to change something. */
    ready,
    recipes,
    filter: shown,
    setFilter,
    timeline:
      only &&
      recipeTimeline(
        ready ? 'ready' : 'shop',
        { step: 'shop', word: `${food.length - unticked.length} of ${food.length}` },
        unticked.length,
      ),
    /** Still to get, by store and aisle. */
    groups: groupByStore(items.filter((item) => !isTicked(item.key))),
    /** Ticked, in the same order. */
    basket: groupByStore(items.filter((item) => isTicked(item.key))).flatMap((group) =>
      group.aisles.flatMap((aisle) => aisle.items),
    ),
    count: items.length,
    tickedCount: items.filter((item) => isTicked(item.key)).length,
    unticked,
    total: totalEuro(items),
    isTicked,
    toggle: (key: string) => {
      if (!ready) setTicked(db, key, !ticks.has(key));
      else if (!isTicked(key)) setAtHome(db, key);
      else if (only) week.buyAgain(only, key);
    },
    finish: () => {
      week.finishShopping(recipes);
      router.dismissTo('/');
    },
    openCook: () => only && router.replace(stepPage('cook', only.id)),
  };
}
