import { Pressable, StyleSheet, Text } from 'react-native';

import type { FoodItem } from '@/core/kitchenCheck';
import type { RecipeBadge } from '@/core/recipeBadges';
import { colors, fonts, fontSize } from '@/ui/theme';

import { FoodCard } from './FoodCard';

type FoodRowProps = {
  item: FoodItem;
  badges: ReadonlyMap<string, RecipeBadge>;
  have: boolean;
  onToggle: () => void;
};

/** One ingredient: tick if you have it. */
export function FoodRow({ item, badges, have, onToggle }: FoodRowProps) {
  return (
    <FoodCard
      item={item}
      badges={badges}
      muted={have}
      lead={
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
      }
    />
  );
}

const styles = StyleSheet.create({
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
});
