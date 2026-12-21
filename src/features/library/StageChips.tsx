import { StyleSheet, Text, View } from 'react-native';

import type { WeekStage } from '@/core/week';
import { colors, fonts, radius, spacing } from '@/ui/theme';

const STAGES: readonly { stage: WeekStage; done: string; todo: string }[] = [
  { stage: 'picking', done: '✓ Kitchen check', todo: 'Kitchen check' },
  { stage: 'shopping', done: '✓ Shop', todo: 'Shop' },
  { stage: 'cooking', done: '✓ Cook', todo: 'Cook' },
];

/** Where this week is: done steps green, the current one dark, later ones grey. */
export function StageChips({ stage }: { stage: WeekStage }) {
  const current = STAGES.findIndex((entry) => entry.stage === stage);
  return (
    <View style={styles.row}>
      {STAGES.map((entry, index) => {
        const look = index < current ? styles.done : index === current ? styles.now : undefined;
        const text =
          index < current ? styles.doneText : index === current ? styles.nowText : undefined;
        return (
          <Text key={entry.stage} style={[styles.chip, look, text]}>
            {index < current ? entry.done : entry.todo}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  chip: {
    overflow: 'hidden',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: colors.neutralSoft,
    color: colors.neutralText,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  done: { backgroundColor: colors.greenSoft },
  doneText: { color: colors.greenText },
  now: { backgroundColor: colors.text },
  nowText: { color: colors.background },
});
