import { StyleSheet, Text, View } from 'react-native';

import type { FoodItem } from '@/core/kitchenCheck';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { productFacts } from './productFacts';

/** Plain list of what's left to buy. The real shopping list (by store and aisle, packs) comes next. */
export function ToBuyList({ items }: { items: readonly FoodItem[] }) {
  if (items.length === 0) {
    return <Text style={styles.empty}>You have everything. Nothing to buy.</Text>;
  }
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item.key} style={styles.row}>
          <Text style={styles.name}>
            {item.name} <Text style={styles.amount}>· {item.amount}</Text>
          </Text>
          {item.product && <Text style={styles.label}>{item.product.label}</Text>}
          {item.product && <Text style={styles.meta}>{productFacts(item.product)}</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  empty: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  row: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: 2 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  amount: { fontFamily: fonts.regular, color: colors.textMuted },
  label: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
});
