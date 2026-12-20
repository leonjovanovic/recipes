import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PickButton } from '@/ui/PickButton';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { VerdictPill } from '@/ui/VerdictPill';

import type { LibraryItem } from './useLibrary';

type RecipeRowProps = {
  item: LibraryItem;
  onOpen: () => void;
  onTogglePick: () => void;
};

/** One recipe in the list: tap the name to open it, the pill to add it to this week. */
export function RecipeRow({ item, onOpen, onTogglePick }: RecipeRowProps) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.main} onPress={onOpen} accessibilityRole="button">
        <Text style={styles.title}>{item.recipe.title}</Text>
        <View style={styles.meta}>
          <VerdictPill verdict={item.verdict} />
          <Text style={styles.time}>{item.recipe.minutes.total} min</Text>
        </View>
      </Pressable>
      <PickButton picked={item.picked} onPress={onTogglePick} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  main: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  time: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
});
