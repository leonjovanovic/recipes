import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { aisleName, euroText, STORE_NAMES } from '@/core/productText';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { goBackOrHome } from '@/ui/navigation';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { ShoppingItemRow } from './ShoppingItemRow';
import { useShoppingList } from './useShoppingList';

/** Shopping list by store and aisle, with ticks, recipe tabs and "Done shopping". */
export function ShoppingListScreen() {
  const list = useShoppingList();
  const [asking, setAsking] = useState(false);
  const confirmFinish = () => (list.unticked.length === 0 ? list.finish() : setAsking(true));
  return (
    <Screen>
      <Text style={styles.back} onPress={goBackOrHome} accessibilityRole="button">
        ‹ This week
      </Text>
      <Text style={styles.title}>Shopping list</Text>
      <View style={styles.tabs}>
        <Tab label="All" active={!list.onlyRecipe} onPress={() => list.setOnlyRecipe(undefined)} />
        {list.recipes.map((recipe) => (
          <Tab
            key={recipe.id}
            label={recipe.title}
            active={list.onlyRecipe === recipe}
            onPress={() => list.setOnlyRecipe(recipe)}
          />
        ))}
      </View>
      <View style={styles.progressWrap}>
        <Text style={styles.meta}>
          {list.tickedCount} of {list.count} in the basket · about {euroText(list.total)}
        </Text>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${list.count ? (100 * list.tickedCount) / list.count : 0}%` },
            ]}
          />
        </View>
      </View>
      {list.count === 0 && <Text style={styles.meta}>Nothing to buy: you have everything.</Text>}
      {list.groups.map((group) => (
        <View key={group.store ?? 'other'} style={styles.group}>
          <Text style={styles.store}>{group.store ? STORE_NAMES[group.store] : 'Anywhere'}</Text>
          {group.aisles.map((aisle) => (
            <View key={aisle.aisle} style={styles.group}>
              {group.store && <Text style={styles.aisle}>{aisleName(aisle.aisle)}</Text>}
              {aisle.items.map((item) => (
                <ShoppingItemRow
                  key={item.key}
                  item={item}
                  ticked={list.isTicked(item.key)}
                  showTags={!list.onlyRecipe && list.recipes.length > 1}
                  onToggle={() => list.toggle(item.key)}
                />
              ))}
            </View>
          ))}
        </View>
      ))}
      <Button label="Done shopping →" onPress={confirmFinish} />
      <Text style={styles.link} onPress={list.editKitchenCheck} accessibilityRole="button">
        Edit kitchen check
      </Text>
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
          Done shopping anyway? You can still come back to the list.
        </Text>
      </ConfirmDialog>
    </Screen>
  );
}

const MISSING_SHOWN = 5;

function notTickedTitle(count: number): string {
  return count === 1 ? '1 thing not ticked' : `${count} things not ticked`;
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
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
  back: {
    marginTop: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.neutralText,
  },
  title: { fontFamily: fonts.title, fontSize: fontSize.xxl, color: colors.text },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tab: {
    maxWidth: '100%',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    backgroundColor: colors.neutralSoft,
  },
  tabOn: { backgroundColor: colors.text },
  tabText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
  tabTextOn: { color: colors.background },
  progressWrap: { gap: spacing.xs },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.neutralSoft },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.green },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  group: { gap: spacing.sm },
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
  link: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
    paddingVertical: spacing.sm,
  },
});
