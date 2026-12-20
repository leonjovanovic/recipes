import { DefaultTheme, type Theme } from 'expo-router';

import { colors } from './theme';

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
