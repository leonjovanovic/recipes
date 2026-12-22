import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { euroText, labelWithoutSize, packSizeText } from '@/core/productText';
import { needTags, type ShoppingItem } from '@/core/shoppingList';
import { productPhotoDetails } from '@/data/productPhotos';
import { ProductPhotoButton } from '@/ui/ProductPhotoButton';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

const SHOP_PHOTO_SIZE = 52;
/** Width of the box's touch area: easy to hit, but the rest of the row doesn't tick. */
const BOX_AREA = 52;

type ShoppingItemRowProps = {
  item: ShoppingItem;
  ticked: boolean;
  /** Not the first row of its card: a thin line above it. */
  line: boolean;
  onToggle: () => void;
};

/** One thing to buy, short: only the box ticks it, so scrolling never does. A row with a "Tip" opens when tapped; the photo gets big. */
export function ShoppingItemRow({ item, ticked, line, onToggle }: ShoppingItemRowProps) {
  const [open, setOpen] = useState(false);
  const product = item.product;
  const photo = product && productPhotoDetails(product);
  const canOpen = Boolean(product?.note || (product?.url && !photo));
  return (
    <View style={line && styles.line}>
      <View style={styles.row}>
        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ticked }}
          accessibilityLabel={item.name}
          style={({ pressed }) => [styles.tickArea, pressed && styles.pressed]}
        >
          <View style={[styles.box, ticked && styles.boxOn]}>
            {ticked && <Text style={styles.tick}>✓</Text>}
          </View>
        </Pressable>
        <Pressable
          onPress={() => setOpen(!open)}
          disabled={!canOpen}
          accessibilityRole={canOpen ? 'button' : undefined}
          accessibilityState={canOpen ? { expanded: open } : undefined}
          style={styles.main}
        >
          <View style={styles.top}>
            <View style={styles.texts}>
              <Text style={[styles.name, ticked && styles.muted]}>{item.name}</Text>
              <Text style={styles.meta} numberOfLines={product && 2}>
                <Text style={styles.grab}>{grabText(item)}</Text>
                {product ? ` · ${labelWithoutSize(product.label)}` : ''}
              </Text>
            </View>
            {canOpen && (
              <View style={[styles.tip, open && styles.tipOpen]}>
                <Ionicons
                  name={open ? 'bulb' : 'bulb-outline'}
                  size={14}
                  color={colors.amberText}
                />
                <Text style={styles.tipText}>Tip</Text>
              </View>
            )}
            {photo && <ProductPhotoButton details={photo} size={SHOP_PHOTO_SIZE} />}
          </View>
        </Pressable>
      </View>
      {open && canOpen && (
        <View style={styles.details}>
          {product?.note && <Text style={styles.note}>{product.note}</Text>}
          <View style={styles.facts}>
            {product?.price?.per === 'pack' && (
              <Text style={styles.price}>{euroText(product.price.eur * item.packs)}</Text>
            )}
            {product?.url && (
              <Text
                style={styles.link}
                onPress={() => void Linking.openURL(product.url ?? '')}
                accessibilityRole="link"
              >
                See product ↗
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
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
  line: { borderTopWidth: 1, borderTopColor: colors.border },
  row: { flexDirection: 'row' },
  tickArea: {
    width: BOX_AREA,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.doneBlock,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.green, borderColor: colors.green },
  tick: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
  main: { flex: 1, justifyContent: 'center', paddingVertical: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  texts: { flex: 1, gap: 1 },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, lineHeight: 21, color: colors.text },
  muted: { color: colors.textMuted },
  grab: { fontFamily: fonts.bold, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, color: colors.textMuted },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.amberSoft,
    paddingLeft: 7,
    paddingRight: 9,
    paddingVertical: 4,
    backgroundColor: colors.amberSoft,
  },
  tipOpen: { borderColor: colors.amberLight },
  tipText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.amberText },
  details: {
    gap: spacing.sm,
    marginLeft: spacing.md,
    marginBottom: spacing.md,
    borderRadius: radius.sm + 2,
    padding: spacing.md,
    backgroundColor: colors.amberSoft,
  },
  note: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 21, color: colors.text },
  facts: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  price: { fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  link: {
    paddingVertical: spacing.xs,
    fontFamily: fonts.bold,
    fontSize: 14,
    color: colors.primaryText,
  },
});
