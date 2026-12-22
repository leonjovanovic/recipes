import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { aisleName, euroText, STORE_NAMES } from '@/core/productText';
import type { ShoppingItem } from '@/core/shoppingList';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { FoldCard } from '@/ui/FoldCard';
import { PageScreen } from '@/ui/PageScreen';
import { RecipeHead } from '@/ui/RecipeHead';
import { RecipeTimeline } from '@/ui/RecipeTimeline';
import { activeRing, colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { ShoppingItemRow } from './ShoppingItemRow';
import { useShoppingList } from './useShoppingList';

/** The page's two parts, by their place in the page: what's left to buy, and the basket below it. */
const LIST_PART = 0;
const BASKET_PART = 1;

/** Shopping list by store and aisle: of one recipe (with its timeline), or of all with a tab per recipe. */
export function ShoppingListScreen({ recipeId }: { recipeId?: string }) {
  const list = useShoppingList(recipeId);
  const [asking, setAsking] = useState(false);
  /** The part being touched stays still when a thing moves from one to the other. */
  const [touched, setTouched] = useState(LIST_PART);
  const confirmFinish = () => (list.unticked.length === 0 ? list.finish() : setAsking(true));
  return (
    <PageScreen
      title="Shopping list"
      header={
        list.only &&
        list.timeline && <RecipeTimeline recipeId={list.only.id} timeline={list.timeline} />
      }
      footer={
        list.ready ? (
          <Button label="On to cooking →" onPress={list.openCook} />
        ) : (
          list.recipes.length > 0 && <Button label="Done shopping →" onPress={confirmFinish} />
        )
      }
      holdStill={touched}
    >
      <View style={styles.part} onTouchStart={() => setTouched(LIST_PART)}>
        {list.only && <RecipeHead id={list.only.id} title={list.only.title} />}
        {list.ready && (
          <Text style={styles.note}>
            {list.unticked.length === 0
              ? 'You have everything. Is something missing? Untick it, and this recipe goes back to Shopping.'
              : 'Tick what you have now. If you untick something, this recipe goes back to Shopping.'}
          </Text>
        )}
        {list.recipes.length > 1 && (
          <View style={styles.tabs}>
            <Tab label="All" active={!list.filter} onPress={() => list.setFilter(undefined)} />
            {list.recipes.map((recipe) => (
              <Tab
                key={recipe.id}
                label={recipe.title}
                active={list.filter === recipe}
                onPress={() => list.setFilter(recipe)}
              />
            ))}
          </View>
        )}
        {list.recipes.length === 0 ? (
          <Text style={styles.meta}>Nothing to shop for. Pick a recipe in This week.</Text>
        ) : (
          <>
            <Text style={styles.meta}>
              {list.tickedCount} of {list.count} {list.ready ? 'at home' : 'in the basket'} · about{' '}
              {euroText(list.total)}
            </Text>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${list.count ? (100 * list.tickedCount) / list.count : 0}%` },
                ]}
              />
            </View>
            {list.count === 0 && (
              <Text style={styles.meta}>Nothing to buy: you have everything.</Text>
            )}
          </>
        )}
        {list.groups.map((group) => (
          <View key={group.store ?? 'other'} style={styles.group}>
            <Text style={styles.store}>{group.store ? STORE_NAMES[group.store] : 'Anywhere'}</Text>
            {group.aisles.map((aisle) => (
              <View key={aisle.aisle} style={styles.group}>
                {group.store && <Text style={styles.aisle}>{aisleName(aisle.aisle)}</Text>}
                <Items items={aisle.items} list={list} />
              </View>
            ))}
          </View>
        ))}
        {list.count > 0 && list.groups.length === 0 && !list.ready && (
          <Text style={styles.allDone}>You have everything. Tap Done shopping.</Text>
        )}
      </View>
      {list.basket.length > 0 && (
        <View onTouchStart={() => setTouched(BASKET_PART)}>
          <FoldCard
            tone="done"
            title={`${list.ready ? 'At home' : 'In the basket'} (${list.basket.length})`}
            startOpen={list.ready}
          >
            <Items items={list.basket} list={list} />
          </FoldCard>
        </View>
      )}
      <ConfirmDialog
        visible={asking}
        title={notTickedTitle(list.unticked.length)}
        cancel={{ label: 'Keep shopping', onPress: () => setAsking(false) }}
        confirm={{
          label: 'Done',
          onPress: () => {
            setAsking(false);
            list.finish();
          },
        }}
        onClose={() => setAsking(false)}
      >
        <Text style={styles.dialogText}>Still not in the basket:</Text>
        <View style={styles.missing}>
          {list.unticked.slice(0, MISSING_SHOWN).map((item) => (
            <Text key={item.key} style={styles.missingItem}>
              • {item.name}
            </Text>
          ))}
          {list.unticked.length > MISSING_SHOWN && (
            <Text style={styles.meta}>and {list.unticked.length - MISSING_SHOWN} more</Text>
          )}
        </View>
        <Text style={styles.dialogText}>
          Done shopping anyway? You can find them later: open the recipe, then tap Shop.
        </Text>
      </ConfirmDialog>
    </PageScreen>
  );
}

type ItemsProps = { items: readonly ShoppingItem[]; list: ReturnType<typeof useShoppingList> };

/** Things to buy together in one card. */
function Items({ items, list }: ItemsProps) {
  return (
    <View style={styles.card}>
      {items.map((item, index) => (
        <ShoppingItemRow
          key={item.key}
          item={item}
          ticked={list.isTicked(item.key)}
          line={index > 0}
          onToggle={() => list.toggle(item.key)}
        />
      ))}
    </View>
  );
}

const MISSING_SHOWN = 5;

function notTickedTitle(count: number): string {
  return count === 1 ? '1 thing not ticked' : `${count} things not ticked`;
}

type TabProps = { label: string; active: boolean; onPress: () => void };

function Tab({ label, active, onPress }: TabProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.tab, active && styles.tabOn]}
    >
      <Text style={[styles.tabText, active && styles.tabTextOn]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tab: {
    maxWidth: '100%',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    borderWidth: 2,
    borderColor: colors.neutralSoft,
    paddingVertical: 5,
    backgroundColor: colors.neutralSoft,
  },
  tabOn: activeRing,
  tabText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
  },
  tabTextOn: { fontFamily: fonts.bold, color: colors.primaryText },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.neutralSoft },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.green },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  part: { gap: spacing.lg },
  group: { gap: spacing.sm },
  card: {
    borderRadius: radius.md,
    paddingRight: spacing.md,
    backgroundColor: colors.surface,
  },
  allDone: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
  store: {
    fontFamily: fonts.title,
    fontSize: fontSize.lg + 2,
    color: colors.text,
    marginTop: spacing.sm,
  },
  aisle: {
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  dialogText: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.text,
  },
  missing: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  missingItem: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
  note: {
    overflow: 'hidden',
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.sand,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.text,
  },
});
