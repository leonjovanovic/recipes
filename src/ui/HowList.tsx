import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Step } from '@/core/content';
import { colors, fonts, fontSize, radius, spacing } from './theme';

type HowListProps = {
  step: Step;
  /** "start": show the timer button (optional timers only); "running": say it runs above; undefined: nothing. */
  timer?: 'start' | 'running';
  onStartTimer?: () => void;
  small?: boolean;
};

/** A step's actions as a numbered list; the action with the timer gets its button right under it. */
export function HowList({ step, timer, onStartTimer, small = false }: HowListProps) {
  return (
    <View style={styles.list}>
      {step.how.map((item, index) => (
        <View key={index} style={styles.row}>
          <Text style={[styles.number, small && styles.numberSmall]}>{index + 1}</Text>
          <View style={styles.main}>
            <Text style={[styles.text, small && styles.textSmall]}>{item.text}</Text>
            {item.timer && timer === 'start' && (
              <Pressable
                onPress={onStartTimer}
                accessibilityRole="button"
                style={styles.timerButton}
              >
                <Text style={styles.timerText}>⏱ Start {step.minutes}-minute timer</Text>
              </Pressable>
            )}
            {item.timer && timer === 'running' && (
              <Text style={styles.running}>⏱ Timer running, see Timers at the top</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.md },
  number: {
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: colors.text,
    color: colors.background,
    textAlign: 'center',
    lineHeight: 26,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
  },
  numberSmall: { width: 22, height: 22, lineHeight: 22, borderRadius: 11, fontSize: 12 },
  main: { flex: 1, gap: spacing.sm },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md + 2,
    lineHeight: 24,
    color: colors.text,
  },
  textSmall: { fontSize: fontSize.md, lineHeight: 21 },
  timerButton: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm + 2,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  timerText: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primaryText },
  running: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.primaryText },
});
