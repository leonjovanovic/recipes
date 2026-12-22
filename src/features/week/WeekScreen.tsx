import { StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import { useNeedsAttention } from '@/data/useNeedsAttention';
import { Button } from '@/ui/Button';
import { OtherCookingDialog } from '@/ui/OtherCookingDialog';
import { Screen } from '@/ui/Screen';
import { TabHeader } from '@/ui/TabHeader';
import { TakeOutDialog } from '@/ui/TakeOutDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { CheckFirstDialog } from './CheckFirstDialog';
import { CookingCard } from './CookingCard';
import { useWeek, type Week } from './useWeek';
import { WeekRecipeRow } from './WeekRecipeRow';
import { WeekSection } from './WeekSection';

/** Start tab: the recipe being cooked, then a section per step, nearest to cooking first. Empty sections are left out. */
export function WeekScreen() {
  const week = useWeek();
  const { cooking, ready, shop, check, editing } = week;
  const empty = ready.length + shop.length + check.length === 0;
  const cookingId = cooking?.id;
  return (
    <Screen>
      <TabHeader
        title="This week"
        dot={useNeedsAttention()}
        action={
          empty
            ? undefined
            : {
                label: editing ? 'Done' : 'Edit',
                description: editing ? 'Done editing' : 'Edit this week',
                onPress: week.toggleEditing,
              }
        }
      />
      {cookingId && <CookingCard key={cookingId} recipeId={cookingId} />}
      {ready.length > 0 && (
        <WeekSection
          title={cooking ? 'Cook next' : 'Ready to cook'}
          icon="flame"
          lock={cooking && (cooking.finished ? 'Rate the other first' : 'Finish cooking first')}
        >
          <Rows
            recipes={ready}
            week={week}
            meta={timeText}
            onOpen={week.openCook}
            locked={cooking !== undefined}
          />
        </WeekSection>
      )}
      {shop.length > 0 && (
        <WeekSection
          title="Shopping"
          icon="basket"
          forAll={
            editing || shop.length < 2
              ? undefined
              : {
                  label: `Shop for ${allText(shop.length)}${itemsText(week.leftToBuy(shop))}`,
                  onPress: () => week.shopFor('all'),
                }
          }
        >
          <Rows
            recipes={shop}
            week={week}
            meta={(recipe) => toBuyText(week.leftToBuy([recipe]))}
            onOpen={week.shopFor}
          />
        </WeekSection>
      )}
      {check.length > 0 && (
        <WeekSection
          title="Kitchen check"
          icon="restaurant"
          forAll={
            editing || check.length < 2
              ? undefined
              : { label: `Check ${allText(check.length)} together`, onPress: week.openCheckAll }
          }
        >
          <Rows
            recipes={check}
            week={week}
            meta={() => 'Not checked yet'}
            onOpen={week.openCheck}
          />
        </WeekSection>
      )}
      {empty && !cooking ? (
        <NothingPicked week={week} />
      ) : (
        <Text style={styles.add} onPress={week.openRecipes} accessibilityRole="button">
          + Add another recipe
        </Text>
      )}
      <TakeOutDialog {...week.takeOutDialog} />
      <CheckFirstDialog {...week.checkFirst} />
      <OtherCookingDialog {...week.otherCooking} />
    </Screen>
  );
}

type RowsProps = {
  recipes: readonly Recipe[];
  week: Week;
  meta: (recipe: Recipe) => string;
  onOpen: (recipe: Recipe) => void;
  locked?: boolean;
};

function Rows({ recipes, week, meta, onOpen, locked }: RowsProps) {
  return recipes.map((recipe, index) => (
    <WeekRecipeRow
      key={recipe.id}
      title={recipe.title}
      meta={meta(recipe)}
      line={index > 0}
      locked={locked}
      onOpen={() => onOpen(recipe)}
      onRemove={week.editing ? () => week.remove(recipe) : undefined}
    />
  ));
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

function timeText({ minutes: { total, active } }: Recipe): string {
  return active < total ? `${total} min · ${active} active` : `${total} min`;
}

function toBuyText(left: number): string {
  return left === 0 ? 'Everything is in the basket' : `${left} to buy`;
}

function itemsText(left: number): string {
  return left === 0 ? '' : ` · ${left} ${left === 1 ? 'item' : 'items'}`;
}

function allText(count: number): string {
  return count === 2 ? 'both' : `all ${count}`;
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
});
