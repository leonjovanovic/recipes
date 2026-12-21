import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clockText, timeLeft, type CookState, type PlannedStep } from '@/core/cooking';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type TimersListProps = {
  timers: readonly PlannedStep[];
  state: CookState;
  now: number;
  onReady: (entry: PlannedStep) => void;
  onPause: (entry: PlannedStep) => void;
  onPlusMinute: (entry: PlannedStep) => void;
};

/** Every running timer, one row each, so 3 or 4 simply stack. Tap a row for +1 min and Pause. */
export function TimersList({ timers, state, now, ...actions }: TimersListProps) {
  const [open, setOpen] = useState<number | null>(null);
  if (timers.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Timers</Text>
      {timers.map((entry) => {
        const left = timeLeft(entry.step, state.get(entry.index), now) ?? 0;
        const up = left <= 0 && entry.status !== 'paused';
        const paused = entry.status === 'paused';
        return (
          <Pressable
            key={entry.index}
            onPress={() => setOpen(open === entry.index ? null : entry.index)}
            style={[styles.row, up && styles.rowUp]}
          >
            <View style={styles.top}>
              <Text style={[styles.clock, up && styles.clockUp]}>
                {up ? 'Ready!' : clockText(left)}
              </Text>
              <View style={styles.main}>
                <Text style={styles.name}>{entry.step.title}</Text>
                <Text style={styles.watch}>
                  {paused
                    ? 'Paused'
                    : up
                      ? 'Time is up. Tap ✓ when done.'
                      : (entry.step.watch ?? 'Running')}
                </Text>
              </View>
              <Pressable
                onPress={() => actions.onReady(entry)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${entry.step.title} is done`}
                style={styles.ok}
              >
                <Text style={styles.okText}>✓</Text>
              </Pressable>
            </View>
            {open === entry.index && (
              <View style={styles.actions}>
                <Action label="+1 minute" onPress={() => actions.onPlusMinute(entry)} />
                {!up && (
                  <Action
                    label={paused ? 'Go on' : 'Pause'}
                    onPress={() => actions.onPause(entry)}
                  />
                )}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  heading: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.neutralText },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  rowUp: { backgroundColor: colors.primarySoft },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  clock: {
    minWidth: 76,
    fontFamily: fonts.bold,
    fontSize: 28,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  clockUp: { fontSize: fontSize.xl, color: colors.primaryText },
  main: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
  watch: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  ok: {
    width: 52,
    height: 44,
    borderRadius: radius.sm + 2,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okText: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.onPrimary },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.sm + 2,
    paddingVertical: 10,
    backgroundColor: colors.neutralSoft,
  },
  actionText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
});
