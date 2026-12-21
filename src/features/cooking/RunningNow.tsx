import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clockText, timeLeft, timerLength, type CookState, type PlannedStep } from '@/core/cooking';
import { DrainBar, PulseDot, ShimmerBar } from '@/ui/RunningMarks';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type RunningNowProps = {
  items: readonly PlannedStep[];
  state: CookState;
  now: number;
  onReady: (entry: PlannedStep) => void;
  onPause: (entry: PlannedStep) => void;
  onPlusMinute: (entry: PlannedStep) => void;
  onMinusMinute: (entry: PlannedStep) => void;
};

const MINUTE_MS = 60_000;

/**
 * Everything running alongside: timers and things to watch. Both use the same row (text + ✓); a
 * timer row also has its countdown on the left, and tapping it gives −1 minute, +1 minute and Pause.
 */
export function RunningNow({ items, state, now, ...actions }: RunningNowProps) {
  const [open, setOpen] = useState<number | null>(null);
  if (items.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <View style={styles.headingRow}>
        <PulseDot />
        <Text style={styles.heading}>Running now</Text>
      </View>
      {items.map((entry) => {
        const own = state.get(entry.index);
        const left = timeLeft(entry.step, own, now);
        if (left === undefined) {
          return (
            <RunningRow
              key={entry.index}
              entry={entry}
              mark={<ShimmerBar />}
              onReady={() => actions.onReady(entry)}
            >
              <Text style={styles.name}>{entry.step.title}</Text>
              {entry.step.watch && <Text style={styles.watch}>{entry.step.watch}</Text>}
              <Text style={styles.small}>{sinceText(own?.startedAt, entry.step.minutes, now)}</Text>
            </RunningRow>
          );
        }
        const paused = entry.status === 'paused';
        const up = left <= 0 && !paused;
        return (
          <RunningRow
            key={entry.index}
            entry={entry}
            up={up}
            mark={<DrainBar share={left / timerLength(entry.step, own)} />}
            lead={
              <Text style={[styles.clock, up && styles.clockUp]}>
                {up ? 'Ready!' : clockText(left)}
              </Text>
            }
            onPress={() => setOpen(open === entry.index ? null : entry.index)}
            onReady={() => actions.onReady(entry)}
            below={
              open === entry.index && (
                <View style={styles.actions}>
                  {left > MINUTE_MS && (
                    <Action label="−1 minute" onPress={() => actions.onMinusMinute(entry)} />
                  )}
                  <Action label="+1 minute" onPress={() => actions.onPlusMinute(entry)} />
                  {!up && (
                    <Action
                      label={paused ? 'Go on' : 'Pause'}
                      onPress={() => actions.onPause(entry)}
                    />
                  )}
                </View>
              )
            }
          >
            <Text style={styles.name}>{entry.step.title}</Text>
            <Text style={styles.small}>
              {paused
                ? 'Paused'
                : up
                  ? 'Time is up. Tap ✓ when done.'
                  : (entry.step.watch ?? 'Running')}
            </Text>
          </RunningRow>
        );
      })}
    </View>
  );
}

type RunningRowProps = {
  entry: PlannedStep;
  children: ReactNode;
  lead?: ReactNode;
  below?: ReactNode;
  /** The bar at the bottom that shows it's running. */
  mark: ReactNode;
  up?: boolean;
  onPress?: () => void;
  onReady: () => void;
};

/** The shared row: optional countdown on the left, the text, and the green ✓ on the right. */
function RunningRow({
  entry,
  children,
  lead,
  below,
  mark,
  up = false,
  onPress,
  onReady,
}: RunningRowProps) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[styles.row, up && styles.rowUp]}>
      <View style={styles.top}>
        {lead}
        <View style={styles.main}>{children}</View>
        <Pressable
          onPress={onReady}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`${entry.step.title} is done`}
          style={styles.ok}
        >
          <Text style={styles.okText}>✓</Text>
        </Pressable>
      </View>
      {below}
      {mark}
    </Pressable>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function sinceText(
  startedAt: number | undefined,
  minutes: number | undefined,
  now: number,
): string {
  const since = startedAt === undefined ? 0 : Math.max(0, Math.floor((now - startedAt) / 60_000));
  const started = since === 0 ? 'Started just now' : `Started ${since} min ago`;
  return minutes === undefined ? started : `${started} · usually about ${minutes} min`;
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.neutralText },
  row: {
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    paddingBottom: spacing.md + 4,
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
  main: { flex: 1, gap: 3 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, lineHeight: 21, color: colors.text },
  watch: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 20,
    color: colors.amberText,
  },
  small: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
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
