import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCookingRecipeId } from '@/data/cookRepository';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { todoText, watchedClock, watchedLabel } from './cookingText';
import { useCookingNow } from './useCookingNow';

/** Dark bar above the tabs while a recipe is being cooked: its first timer and the way back to it. */
export function CookingBar() {
  const recipeId = useCookingRecipeId();
  return recipeId ? <Bar key={recipeId} recipeId={recipeId} /> : null;
}

function Bar({ recipeId }: { recipeId: string }) {
  const cooking = useCookingNow(recipeId);
  if (!cooking) return null;
  const watched = cooking.finished ? undefined : cooking.watched;
  const clock = watched ? watchedClock(watched) : '';
  const todo = todoText(cooking);
  return (
    <Pressable
      style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
      onPress={cooking.open}
      accessibilityRole="button"
      accessibilityLabel={`Continue cooking ${cooking.title}`}
    >
      {clock !== '' && <Text style={styles.clock}>{clock}</Text>}
      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {cooking.title}
        </Text>
        <Text style={styles.line} numberOfLines={1}>
          {watched ? watchedLabel(watched) : `${todo.lead}${todo.text}`}
        </Text>
      </View>
      <Text style={styles.button}>{cooking.finished ? 'Rate it' : 'Continue'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopLeftRadius: radius.lg - 6,
    borderTopRightRadius: radius.lg - 6,
    backgroundColor: colors.board,
  },
  pressed: { opacity: 0.9 },
  clock: {
    fontFamily: fonts.bold,
    fontSize: fontSize.xl - 2,
    fontVariant: ['tabular-nums'],
    color: colors.onBoard,
  },
  texts: { flex: 1 },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.onBoard },
  line: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.boardMuted },
  button: {
    overflow: 'hidden',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    backgroundColor: colors.primary,
    fontFamily: fonts.bold,
    fontSize: fontSize.md,
    color: colors.onPrimary,
  },
});
