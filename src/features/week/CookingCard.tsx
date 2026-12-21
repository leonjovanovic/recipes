import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { WatchedStep } from '@/core/cooking';
import { Button } from '@/ui/Button';
import { useDrainStyle } from '@/ui/motion';
import { PulseDot } from '@/ui/RunningMarks';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { todoText, watchedClock, watchedLabel } from './cookingText';
import { useCookingNow } from './useCookingNow';

/** The recipe being cooked, as a dark chalkboard: its first timer, the step to do now and Continue. */
export function CookingCard({ recipeId }: { recipeId: string }) {
  const cooking = useCookingNow(recipeId);
  if (!cooking) return null;
  const todo = todoText(cooking);
  return (
    <View style={styles.board}>
      <View>
        <View style={styles.headingRow}>
          <PulseDot color={colors.boardGreen} />
          <Text style={styles.heading}>{cooking.finished ? 'Cooked' : 'Cooking now'}</Text>
        </View>
        <Text style={styles.title}>{cooking.title}</Text>
      </View>
      {cooking.watched && !cooking.finished && (
        <Watched watched={cooking.watched} moreRunning={cooking.moreRunning} />
      )}
      <Text style={styles.todo}>
        {todo.lead}
        <Text style={styles.todoStep}>{todo.text}</Text>
      </Text>
      <Button label={cooking.finished ? 'Rate it →' : 'Continue →'} onPress={cooking.open} />
    </View>
  );
}

function Watched({ watched, moreRunning }: { watched: WatchedStep; moreRunning: number }) {
  const clock = watchedClock(watched);
  return (
    <View style={styles.watched}>
      <View style={styles.clockRow}>
        {clock !== '' && <Text style={styles.clock}>{clock}</Text>}
        <Text style={styles.watchedText}>{watchedLabel(watched)}</Text>
      </View>
      {clock !== '' && <BoardBar share={watched.share} />}
      {moreRunning > 0 && <Text style={styles.more}>+ {moreRunning} more running</Text>}
    </View>
  );
}

function BoardBar({ share }: { share: number }) {
  const style = useDrainStyle(share);
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.left, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    backgroundColor: colors.board,
    borderRadius: radius.lg - 6,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.boardGreenText },
  title: {
    marginTop: spacing.xs,
    fontFamily: fonts.title,
    fontSize: fontSize.xl,
    color: colors.onBoard,
  },
  watched: { gap: spacing.sm },
  clockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  clock: {
    fontFamily: fonts.bold,
    fontSize: 34,
    lineHeight: 40,
    fontVariant: ['tabular-nums'],
    color: colors.onBoard,
  },
  watchedText: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.boardMuted,
  },
  more: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.boardMuted },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: colors.boardTrack },
  left: { alignSelf: 'flex-end', height: 6, backgroundColor: colors.boardGreen },
  todo: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md + 1,
    lineHeight: 22,
    color: colors.boardMuted,
  },
  todoStep: { fontFamily: fonts.bold, color: colors.onBoard },
});
