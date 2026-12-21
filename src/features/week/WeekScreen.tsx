import { StyleSheet, Text, View } from 'react-native';

import { useNeedsAttention } from '@/data/useNeedsAttention';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { TabHeader } from '@/ui/TabHeader';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { CookingCard } from './CookingCard';
import { useWeek, type Week } from './useWeek';
import { WeekRecipeRow } from './WeekRecipeRow';
import { WeekStops } from './WeekStops';

/** Start tab: what to do now. The road of the week, the recipe being cooked, and the picked recipes with one next step. */
export function WeekScreen() {
  const week = useWeek();
  return (
    <Screen>
      <TabHeader title="This week" dot={useNeedsAttention()} />
      {!week.empty && (
        <WeekStops
          stage={week.stage}
          onOpen={{ picking: week.openKitchenCheck, shopping: week.openShoppingList }}
        />
      )}
      {week.cookingId && <CookingCard key={week.cookingId} recipeId={week.cookingId} />}
      {week.empty ? (
        !week.cookingId && <NothingPicked week={week} />
      ) : week.stage === 'cooking' ? (
        <ReadyToCook week={week} />
      ) : (
        <NextStep week={week} />
      )}
    </Screen>
  );
}

function NothingPicked({ week }: { week: Week }) {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>
        {week.gettingRecipes
          ? 'Getting your recipes…'
          : 'Nothing picked yet. Choose 2 or 3 recipes for the next days.'}
      </Text>
      <Button label="Choose recipes →" onPress={week.openRecipes} />
    </View>
  );
}

function NextStep({ week }: { week: Week }) {
  return (
    <>
      <View style={styles.box}>
        {week.recipes.map((recipe) => (
          <WeekRecipeRow
            key={recipe.id}
            recipe={recipe}
            onOpen={() => week.openRecipe(recipe.id)}
            onRemove={() => week.remove(recipe.id)}
          />
        ))}
        {week.stage === 'picking' ? (
          <Button label="Kitchen check →" onPress={week.openKitchenCheck} />
        ) : (
          <Button
            label={`Shopping list · ${week.toBuyCount} items →`}
            onPress={week.openShoppingList}
          />
        )}
      </View>
      <Text style={styles.add} onPress={week.openRecipes} accessibilityRole="button">
        + Add another recipe
      </Text>
    </>
  );
}

function ReadyToCook({ week }: { week: Week }) {
  if (week.recipes.length === 0) return null;
  return (
    <>
      <Text style={styles.heading}>
        {week.cookingId ? 'Also ready to cook' : 'Ready to cook. Pick one.'}
      </Text>
      {week.recipes.map((recipe) => (
        <WeekRecipeRow
          key={recipe.id}
          card
          recipe={recipe}
          onOpen={() => week.openRecipe(recipe.id)}
          onCook={() => week.openCook(recipe.id)}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 6,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm + 2,
  },
  text: {
    padding: spacing.xs,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.text,
  },
  add: {
    textAlign: 'center',
    paddingVertical: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: fontSize.md + 1,
    color: colors.primaryText,
  },
  heading: {
    marginBottom: -spacing.sm,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.textMuted,
  },
});
