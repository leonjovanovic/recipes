import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { Recipe } from '@/core/content';
import { useRecipes } from '@/data/contentRepository';
import { useSyncStatus } from '@/data/contentSync';
import { useOtherCooking } from '@/data/useOtherCooking';
import { useWeekPicks } from '@/data/useWeekPicks';
import { useWeekPlan } from '@/data/useWeekPlan';
import { stepPage } from '@/ui/navigation';

/** This week: the recipe being cooked, and the others by their next step. Tapping one opens that step for it alone. */
export function useWeek() {
  const week = useWeekPlan();
  const { plan, leftToBuy } = week;
  const noRecipesYet = useRecipes().length === 0;
  const cooking = useOtherCooking();
  const picks = useWeekPicks();
  const [editing, setEditing] = useState(false);
  useFocusEffect(useCallback(() => () => setEditing(false), [setEditing]));
  /** Shopping for one recipe or for all, held back by the question about unchecked recipes. */
  const [shopping, setShopping] = useState<Recipe | 'all' | undefined>(undefined);
  /** A ready recipe tapped while another one is cooking. */
  const [blocked, setBlocked] = useState<Recipe | undefined>(undefined);

  const notCooking = (recipe: Recipe) => recipe.id !== cooking?.id;
  const goShopping = (what: Recipe | 'all') => {
    setShopping(undefined);
    router.push(what === 'all' ? '/shopping-list' : stepPage('shop', what.id));
  };
  const shopFor = (what: Recipe | 'all') => {
    const recipes = what === 'all' ? plan.shop : [what];
    const begun = leftToBuy(recipes) < week.toBuy(recipes).length;
    if (plan.check.length > 0 && !begun) setShopping(what);
    else goShopping(what);
  };

  return {
    /** The recipe being cooked has its own card, so it isn't in these lists. */
    ready: plan.ready.filter(notCooking),
    shop: plan.shop.filter(notCooking),
    check: plan.check.filter(notCooking),
    cooking,
    leftToBuy,
    gettingRecipes: useSyncStatus().running && noRecipesYet,
    /** While editing, every recipe has a bin instead of its next step. Ends when Leon leaves the tab. */
    editing,
    toggleEditing: () => setEditing(!editing),
    remove: picks.takeOut,
    takeOutDialog: picks.dialog,
    openRecipes: () => router.navigate('/recipes'),
    openCheck: (recipe: Recipe) => router.push(stepPage('check', recipe.id)),
    openCheckAll: () => router.push('/kitchen-check'),
    shopFor,
    openCook: (recipe: Recipe) =>
      cooking ? setBlocked(recipe) : router.push(stepPage('cook', recipe.id)),
    /** Asked before shopping while some recipes aren't checked; not again once the basket has something. */
    checkFirst: {
      visible: shopping !== undefined,
      titles: plan.check.map((recipe) => recipe.title),
      onCheck: () => {
        setShopping(undefined);
        router.push('/kitchen-check');
      },
      onShop: () => shopping && goShopping(shopping),
      onClose: () => setShopping(undefined),
    },
    otherCooking: {
      other: cooking,
      visible: blocked !== undefined,
      onOpen: () => {
        setBlocked(undefined);
        if (cooking) router.push(stepPage('cook', cooking.id));
      },
      onStopped: () => {
        setBlocked(undefined);
        if (blocked) router.push(stepPage('cook', blocked.id));
      },
      onClose: () => setBlocked(undefined),
    },
  };
}

/** Everything This week shows and does. */
export type Week = ReturnType<typeof useWeek>;
