import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { FoodItem } from '@/core/kitchenCheck';
import { productFacts } from '@/core/productText';
import { productPhotoDetails } from '@/data/productPhotos';
import { ProductPhotoButton } from '@/ui/ProductPhotoButton';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

const KITCHEN_PHOTO_SIZE = 48;

type FoodRowProps = {
  item: FoodItem;
  have: boolean;
  onToggle: () => void;
};

/** One ingredient: tick if you have it; tap the photo to see it big, the name to see the product. */
export function FoodRow({ item, have, onToggle }: FoodRowProps) {
  const [open, setOpen] = useState(false);
  const product = item.product;
  const photo = product && productPhotoDetails(product);
  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <Pressable
          onPress={onToggle}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: have }}
          accessibilityLabel={`Have ${item.name}`}
          style={[styles.box, have && styles.boxOn]}
        >
          {have && <Text style={styles.tick}>✓</Text>}
        </Pressable>
        {photo && <ProductPhotoButton details={photo} size={KITCHEN_PHOTO_SIZE} />}
        <Pressable
          style={styles.opener}
          onPress={() => setOpen(!open)}
          disabled={!product}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
        >
          <View style={styles.main}>
            <Text style={[styles.name, have && styles.nameHave]}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.amount} ·{' '}
              {item.recipes.length === 1 ? item.recipes[0].title : `${item.recipes.length} recipes`}
            </Text>
          </View>
          {product && <Text style={styles.meta}>{open ? '▴' : '▾'}</Text>}
        </Pressable>
      </View>
      {open && product && (
        <View style={styles.product}>
          <Text style={styles.label}>
            <Text style={styles.bold}>Label: </Text>
            {product.label}
          </Text>
          <Text style={styles.meta}>{productFacts(product)}</Text>
          {product.note && <Text style={styles.meta}>{product.note}</Text>}
          {product.url && (
            <Text style={styles.link} onPress={() => void Linking.openURL(product.url ?? '')}>
              See product ↗
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.green, borderColor: colors.green },
  tick: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
  opener: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  main: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  nameHave: { color: colors.textMuted },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  product: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.md,
    gap: spacing.xs,
  },
  label: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.text },
  bold: { fontFamily: fonts.bold },
  link: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.primaryText,
    marginTop: spacing.xs,
  },
});
