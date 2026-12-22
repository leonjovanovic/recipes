import { StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import type { RecipeBadge } from '@/core/recipeBadges';
import { RecipeDot } from '@/ui/RecipeDots';
import { colors, fonts, radius, spacing } from '@/ui/theme';

type RecipeLegendProps = {
  recipes: readonly Recipe[];
  badges: ReadonlyMap<string, RecipeBadge>;
};

/** The recipes being checked, each with its coloured letter. Only to read: taking one out happens on This week. */
export function RecipeLegend({ recipes, badges }: RecipeLegendProps) {
  return (
    <View style={styles.card}>
      {recipes.map((recipe) => {
        const badge = badges.get(recipe.id);
        return (
          <View key={recipe.id} style={styles.row}>
            {badge && <RecipeDot badge={badge} size={28} />}
            <Text style={styles.title}>{recipe.title}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 6,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md - 2 },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 17, color: colors.text },
});
