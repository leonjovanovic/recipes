import { DefaultTheme, router, type Href, type Theme } from 'expo-router';

import type { RecipeStep } from '@/core/recipeTimeline';

import { colors } from './theme';

/** Goes back, or Home when nothing is behind the screen (e.g. after a reload). */
export function goBackOrHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Light navigator theme, so the screen stack behind screen transitions is our background, not white. */
export const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.red,
  },
};

/** The page of one step for one recipe: its kitchen check, its shopping list or cooking it. */
export function stepPage(step: RecipeStep, recipeId: string): Href {
  if (step === 'cook') return { pathname: '/cook/[id]', params: { id: recipeId } };
  return {
    pathname: step === 'check' ? '/kitchen-check' : '/shopping-list',
    params: { recipe: recipeId },
  };
}
