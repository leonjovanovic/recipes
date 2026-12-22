import { StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import type { RecipeBadge } from '@/core/recipeBadges';

import { badgeColors, colors, fonts } from './theme';

const SMALL = 24;

type RecipeDotProps = { badge: RecipeBadge; size?: number };

/** A recipe's coloured circle with its letters. */
export function RecipeDot({ badge, size = SMALL }: RecipeDotProps) {
  const backgroundColor = badgeColors[badge.colorIndex % badgeColors.length];
  const fontSize = size * (badge.letters.length > 1 ? 0.42 : 0.52);
  return (
    <View
      style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor }]}
    >
      <Text style={[styles.letters, { fontSize, lineHeight: size }]}>{badge.letters}</Text>
    </View>
  );
}

type RecipeDotsProps = {
  recipes: readonly Recipe[];
  badges: ReadonlyMap<string, RecipeBadge>;
};

/** Which recipes need something. Nothing when there is only one recipe, because then it's always that one. */
export function RecipeDots({ recipes, badges }: RecipeDotsProps) {
  if (badges.size < 2) return null;
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`For ${recipes.map((recipe) => recipe.title).join(' and ')}`}
    >
      {recipes.map((recipe) => {
        const badge = badges.get(recipe.id);
        return badge && <RecipeDot key={recipe.id} badge={badge} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  dot: { alignItems: 'center', justifyContent: 'center' },
  letters: { fontFamily: fonts.bold, textAlign: 'center', color: colors.onPrimary },
});
