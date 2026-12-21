import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { euroText, packSizeText } from '@/core/productText';
import { needTags, type ShoppingItem } from '@/core/shoppingList';
import { productPhotoDetails } from '@/data/productPhotos';
import { ProductPhotoButton } from '@/ui/ProductPhotoButton';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

const SHOP_PHOTO_SIZE = 80;

type ShoppingItemRowProps = {
  item: ShoppingItem;
  ticked: boolean;
  showTags: boolean;
  onToggle: () => void;
};

/** One thing to buy: tick it into the basket; shows the pack to grab, the label to look for and a big photo (tap it to see it full size). */
export function ShoppingItemRow({ item, ticked, showTags, onToggle }: ShoppingItemRowProps) {
  const product = item.product;
  const photo = product && productPhotoDetails(product);
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: ticked }}
      style={[styles.row, ticked && styles.rowTicked]}
    >
      <View style={[styles.box, ticked && styles.boxOn]}>
        {ticked && <Text style={styles.tick}>✓</Text>}
      </View>
      <View style={styles.main}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.grab}>
          Grab <Text style={styles.bold}>{grabText(item)}</Text>
          {product?.price?.per === 'pack' ? ` · ${euroText(product.price.eur * item.packs)}` : ''}
        </Text>
        {product && <Text style={styles.meta}>{product.label}</Text>}
        {product?.note && <Text style={styles.meta}>{product.note}</Text>}
        {showTags && (
          <View style={styles.tags}>
            {needTags(item).map((tag) => (
              <Text key={tag.recipe.id} style={styles.tag}>
                {tag.recipe.title}: {tag.amount}
              </Text>
            ))}
          </View>
        )}
        {product?.url && (
          <Text style={styles.link} onPress={() => void Linking.openURL(product.url ?? '')}>
            See product ↗
          </Text>
        )}
      </View>
      {photo && <ProductPhotoButton details={photo} size={SHOP_PHOTO_SIZE} />}
    </Pressable>
  );
}

function grabText(item: ShoppingItem): string {
  if (!item.product)
    return needTags(item)
      .map((tag) => tag.amount)
      .join(' + ');
  const { amount, unit } = item.product.pack;
  return `${item.packs} × ${packSizeText(amount, unit)}`;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rowTicked: { opacity: 0.5 },
  box: {
    width: 26,
    height: 26,
    marginTop: 2,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.green, borderColor: colors.green },
  tick: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
  main: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  grab: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.text },
  bold: { fontFamily: fonts.bold },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  tag: {
    overflow: 'hidden',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.neutralSoft,
    color: colors.neutralText,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  link: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.primaryText,
    marginTop: spacing.xs,
  },
});
