import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WeekStage } from '@/core/week';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { StageChips } from './StageChips';
import type { LibraryItem } from './useLibrary';

type ThisWeekBoxProps = {
  week: readonly LibraryItem[];
  stage: WeekStage;
  cookingId?: string;
  toBuyCount: number;
  onOpen: (id: string) => void;
  onCook: (id: string) => void;
  onRemove: (item: LibraryItem) => void;
  onKitchenCheck: () => void;
  onShoppingList: () => void;
};

/** The recipes picked for the coming days, with only the next step of the loop to tap. */
export function ThisWeekBox(props: ThisWeekBoxProps) {
  const { week, stage } = props;
  if (week.length === 0) {
    return (
      <View style={styles.box}>
        <Text style={styles.empty}>Nothing picked yet. Add 2–3 recipes from the list below.</Text>
      </View>
    );
  }
  return (
    <View style={styles.box}>
      <StageChips stage={stage} />
      {week.map((item) => (
        <View key={item.recipe.id} style={styles.row}>
          <Pressable
            style={styles.main}
            onPress={() => props.onOpen(item.recipe.id)}
            accessibilityRole="button"
          >
            <Text style={styles.title}>{item.recipe.title}</Text>
            <Text style={styles.time}>{timeText(item)}</Text>
          </Pressable>
          {stage === 'cooking' ? (
            <Text
              style={[styles.cook, item.recipe.id === props.cookingId && styles.cooking]}
              onPress={() => props.onCook(item.recipe.id)}
              accessibilityRole="button"
            >
              {item.recipe.id === props.cookingId ? '● Continue' : 'Cook →'}
            </Text>
          ) : (
            <Pressable
              onPress={() => props.onRemove(item)}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`Take ${item.recipe.title} out of this week`}
            >
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          )}
        </View>
      ))}
      <NextStep {...props} />
    </View>
  );
}

function NextStep({ stage, toBuyCount, onKitchenCheck, onShoppingList }: ThisWeekBoxProps) {
  if (stage === 'picking') return <Button label="Kitchen check →" onPress={onKitchenCheck} />;
  if (stage === 'shopping') {
    return (
      <>
        <Button label={`Shopping list · ${toBuyCount} items →`} onPress={onShoppingList} />
        <Text style={styles.link} onPress={onKitchenCheck} accessibilityRole="button">
          Edit kitchen check
        </Text>
      </>
    );
  }
  return (
    <>
      <Text style={styles.ready}>Ready to cook. Tap Cook on a recipe.</Text>
      <Text style={styles.link} onPress={onShoppingList} accessibilityRole="button">
        Back to the shopping list
      </Text>
    </>
  );
}

function timeText(item: LibraryItem): string {
  const { total, active } = item.recipe.minutes;
  return active < total ? `${total} min · ${active} active` : `${total} min`;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 6,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    padding: spacing.md,
    gap: spacing.sm,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.textMuted,
    padding: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  main: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  time: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  remove: {
    fontFamily: fonts.medium,
    fontSize: fontSize.lg,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
  cooking: {
    overflow: 'hidden',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    color: colors.onPrimary,
  },
  cook: {
    fontFamily: fonts.bold,
    fontSize: fontSize.md,
    color: colors.primaryText,
    padding: spacing.xs,
  },
  ready: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.greenText,
    textAlign: 'center',
  },
  link: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
    paddingVertical: spacing.xs,
  },
});
