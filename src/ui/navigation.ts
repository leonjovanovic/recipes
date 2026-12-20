import { DefaultTheme, router, type Theme } from 'expo-router';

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
