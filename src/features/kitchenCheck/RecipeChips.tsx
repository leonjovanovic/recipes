import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

type RecipeChipsProps = {
  recipes: readonly Recipe[];
  onDrop: (recipe: Recipe) => void;
};

/** The recipes being checked; ✕ drops one from this week. */
export function RecipeChips({ recipes, onDrop }: RecipeChipsProps) {
  return (
    <View style={styles.chips}>
      {recipes.map((recipe) => (
        <Pressable
          key={recipe.id}
          onPress={() => onDrop(recipe)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Drop ${recipe.title} from this week`}
          style={styles.chip}
        >
          <Text style={styles.label}>{recipe.title} ✕</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.text },
});
