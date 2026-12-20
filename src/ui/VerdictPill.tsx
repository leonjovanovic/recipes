import { StyleSheet, Text } from 'react-native';

import type { Verdict } from '@/core/library';

import { colors, fonts, radius, spacing } from './theme';

const LOOK: Readonly<Record<Verdict, { label: string; backgroundColor: string; color: string }>> = {
  'to-try': { label: 'To try', backgroundColor: colors.neutralSoft, color: colors.neutralText },
  favourite: { label: 'Favourite', backgroundColor: colors.primarySoft, color: colors.primaryText },
  everyday: { label: 'Everyday', backgroundColor: colors.greenSoft, color: colors.greenText },
  'not-again': {
    label: 'Not again',
    backgroundColor: colors.neutralSoft,
    color: colors.neutralText,
  },
};

/** Label of a verdict, e.g. "Favourite". */
export function verdictLabel(verdict: Verdict): string {
  return LOOK[verdict].label;
}

/** Small coloured label with a recipe's verdict. */
export function VerdictPill({ verdict }: { verdict: Verdict }) {
  const { label, backgroundColor, color } = LOOK[verdict];
  return <Text style={[styles.pill, { backgroundColor, color }]}>{label}</Text>;
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
});
