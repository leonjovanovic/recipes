import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clockText, timeLeft, barLength, type PlannedStep } from '@/core/cooking';
import { BoardBar, ShimmerBar } from '@/ui/RunningMarks';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { CookSession } from './useCookSession';

const MINUTE_MS = 60_000;

/**
 * The dark board under the title with everything that runs: it never scrolls away. Two fit next to
 * each other. Tapping one opens its buttons; one that's ready is green and a tap finishes it.
 */
export function TimerBoard({ session }: { session: CookSession }) {
  const [openIndex, setOpenIndex] = useState<number | undefined>(undefined);
  const items = session.timers.map((entry) => ({
    entry,
    left: timeLeft(entry.step, session.state.get(entry.index), session.now),
    paused: entry.status === 'paused',
  }));
  if (items.length === 0) return null;
  const isUp = ({ left, paused }: (typeof items)[number]) =>
    left !== undefined && left <= 0 && !paused;
  const open = items.find((item) => item.entry.index === openIndex && !isUp(item));
  return (
    <View style={styles.board}>
      <View style={styles.cells}>
        {items.map((item, index) => {
          const { entry, left, paused } = item;
          const wide = index === items.length - 1 && index % 2 === 0;
          if (isUp(item)) {
            return (
              <ReadyCell
                key={entry.index}
                entry={entry}
                onDone={() => session.done(entry)}
                onPlusMinute={() => session.plusMinute(entry)}
              />
            );
          }
          const share =
            left === undefined ? 0 : left / barLength(entry.step, session.state.get(entry.index));
          return (
            <Pressable
              key={entry.index}
              style={[styles.cell, item === open && styles.cellOpen]}
              onPress={() => setOpenIndex(item === open ? undefined : entry.index)}
              accessibilityRole="button"
              accessibilityState={{ expanded: item === open }}
              accessibilityHint="Opens Pause, more time and Done"
            >
              <View style={wide && styles.wide}>
                <Text style={[styles.clock, paused && styles.muted]}>
                  {left === undefined ? 'Watch' : clockText(left)}
                </Text>
                <Text style={[styles.name, wide && styles.wideName]} numberOfLines={2}>
                  {paused ? 'Paused · ' : ''}
                  {entry.step.title}
                </Text>
              </View>
              <View style={styles.bar}>
                {left === undefined ? (
                  <View style={styles.shimmer}>
                    <ShimmerBar />
                  </View>
                ) : (
                  <BoardBar share={share} />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
      {open && (
        <View style={styles.panel}>
          <Text style={styles.watch}>{watchText(open.entry, session)}</Text>
          <View style={styles.actions}>
            {open.left !== undefined && (
              <>
                {open.left > MINUTE_MS && (
                  <Action onPress={() => session.minusMinute(open.entry)}>−1 min</Action>
                )}
                <Action onPress={() => session.plusMinute(open.entry)}>+1 min</Action>
                <Action onPress={() => session.pause(open.entry)}>
                  {open.paused ? 'Go on' : 'Pause'}
                </Action>
              </>
            )}
            <Action done onPress={() => session.done(open.entry)}>
              ✓ Done
            </Action>
          </View>
        </View>
      )}
    </View>
  );
}

type ReadyCellProps = { entry: PlannedStep; onDone: () => void; onPlusMinute: () => void };

/** A timer that has run out: tap it when it's done, or give it one more minute. */
function ReadyCell({ entry, onDone, onPlusMinute }: ReadyCellProps) {
  return (
    <View style={[styles.cell, styles.cellReady]}>
      <Pressable
        onPress={onDone}
        style={({ pressed }) => [styles.readyMain, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Ready: ${entry.step.title}. Tap when done`}
      >
        <Text style={styles.ready}>Ready!</Text>
        <Text style={styles.readyText}>{entry.step.ready ?? entry.step.title}</Text>
      </Pressable>
      <View style={styles.readyActions}>
        <Action done outlined onPress={onDone}>
          ✓ Done
        </Action>
        <Action outlined onPress={onPlusMinute}>
          +1 min
        </Action>
      </View>
    </View>
  );
}

type ActionProps = {
  children: ReactNode;
  onPress: () => void;
  /** The green one that finishes the step. */
  done?: boolean;
  /** On the green cell: white, or only a white border. */
  outlined?: boolean;
};

function Action({ children, onPress, done = false, outlined = false }: ActionProps) {
  const look = outlined
    ? done
      ? styles.onGreenMain
      : styles.onGreen
    : done
      ? styles.actionDone
      : undefined;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.action, look, pressed && styles.pressed]}
    >
      <Text style={[styles.actionText, outlined && done && styles.greenText]}>{children}</Text>
    </Pressable>
  );
}

function watchText({ step, index }: PlannedStep, { state, now }: CookSession): string {
  const startedAt = state.get(index)?.startedAt ?? now;
  const since = Math.max(0, Math.floor((now - startedAt) / MINUTE_MS));
  const started = since === 0 ? 'Started just now.' : `Started ${since} min ago.`;
  return step.watch ? `${step.watch} ${started}` : started;
}

const styles = StyleSheet.create({
  board: { padding: 6, backgroundColor: colors.board },
  cells: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    flexGrow: 1,
    flexBasis: '46%',
    justifyContent: 'space-between',
    borderRadius: radius.md - 2,
    paddingHorizontal: 10,
    paddingVertical: spacing.sm,
  },
  cellOpen: { backgroundColor: colors.boardRaised },
  cellReady: { gap: spacing.sm, backgroundColor: colors.green },
  wide: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  clock: {
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 33,
    fontVariant: ['tabular-nums'],
    color: colors.onBoard,
  },
  muted: { color: colors.boardMuted },
  name: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 19,
    color: colors.boardMuted,
  },
  wideName: { flex: 1, fontSize: fontSize.md, lineHeight: 20 },
  bar: { marginTop: 7 },
  shimmer: { height: 4 },
  readyMain: { gap: 1 },
  ready: { fontFamily: fonts.bold, fontSize: fontSize.xl, lineHeight: 31, color: colors.onPrimary },
  readyText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 20,
    color: colors.onPrimary,
  },
  readyActions: { flexDirection: 'row', gap: 6 },
  panel: { gap: spacing.sm, paddingHorizontal: 6, paddingTop: spacing.sm, paddingBottom: 6 },
  watch: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 20,
    color: colors.boardMuted,
  },
  actions: { flexDirection: 'row', gap: 7 },
  action: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm + 2,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.boardTrack,
  },
  actionDone: { flex: 1.2, backgroundColor: colors.green },
  onGreen: { borderColor: colors.onPrimary, backgroundColor: 'transparent' },
  onGreenMain: { backgroundColor: colors.onPrimary },
  actionText: { fontFamily: fonts.bold, fontSize: 14, color: colors.onPrimary },
  greenText: { color: colors.greenText },
  pressed: { opacity: 0.7 },
});
