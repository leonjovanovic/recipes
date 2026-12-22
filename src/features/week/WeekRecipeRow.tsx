import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type WeekRecipeRowProps = {
  recipe: Recipe;
  /** On a card of its own (ready to cook), not inside the week's box. */
  card?: boolean;
  onOpen: () => void;
  /** "Cook →" on the right. */
  onCook?: () => void;
  /** A bin on the right (while editing). */
  onRemove?: () => void;
};

/** A picked recipe: tap the name to read it; on the right "Cook →" or, while editing, a bin to take it out of this week. */
export function WeekRecipeRow({
  recipe,
  card = false,
  onOpen,
  onCook,
  onRemove,
}: WeekRecipeRowProps) {
  return (
    <View style={[styles.row, card && styles.card]}>
      <Pressable style={styles.main} onPress={onOpen} accessibilityRole="button">
        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.time}>{timeText(recipe)}</Text>
      </Pressable>
      {onCook && (
        <Pressable
          style={styles.action}
          onPress={onCook}
          accessibilityRole="button"
          accessibilityLabel={`Cook ${recipe.title}`}
        >
          <Text style={styles.cook}>Cook →</Text>
        </Pressable>
      )}
      {onRemove && (
        <Pressable
          style={styles.action}
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Take ${recipe.title} out of this week`}
        >
          <View style={styles.bin}>
            <Ionicons name="trash-outline" size={19} color={colors.red} />
          </View>
        </Pressable>
      )}
    </View>
  );
}

function timeText({ minutes: { total, active } }: Recipe): string {
  return active < total ? `${total} min · ${active} active` : `${total} min`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    paddingLeft: spacing.md,
    backgroundColor: colors.background,
  },
  card: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  main: { flex: 1, gap: 2, paddingVertical: spacing.md },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  time: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  action: {
    minWidth: 48,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bin: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.red,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cook: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.primaryText },
});
