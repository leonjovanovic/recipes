import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { LibraryItem } from './useLibrary';

type ThisWeekBoxProps = {
  week: readonly LibraryItem[];
  onOpen: (id: string) => void;
  onRemove: (item: LibraryItem) => void;
  onKitchenCheck: () => void;
};

/** The recipes picked for the coming days, on top of the Library. */
export function ThisWeekBox({ week, onOpen, onRemove, onKitchenCheck }: ThisWeekBoxProps) {
  return (
    <View style={styles.box}>
      {week.length === 0 ? (
        <Text style={styles.empty}>Nothing picked yet. Add 2–3 recipes from the list below.</Text>
      ) : (
        week.map((item) => (
          <View key={item.recipe.id} style={styles.row}>
            <Pressable
              style={styles.main}
              onPress={() => onOpen(item.recipe.id)}
              accessibilityRole="button"
            >
              <Text style={styles.title}>{item.recipe.title}</Text>
              <Text style={styles.time}>{timeText(item)}</Text>
            </Pressable>
            <Pressable
              onPress={() => onRemove(item)}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={`Take ${item.recipe.title} out of this week`}
            >
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        ))
      )}
      {week.length > 0 && <Button label="Kitchen check →" onPress={onKitchenCheck} />}
    </View>
  );
}

function timeText(item: LibraryItem): string {
  const { total, active } = item.recipe.minutes;
  return active < total ? `${total} min · ${active} active` : `${total} min`;
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 6,
    borderWidth: 1,
    borderColor: colors.primarySoft,
    padding: spacing.md,
    gap: spacing.sm,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.textMuted,
    padding: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  main: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  time: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  remove: {
    fontFamily: fonts.medium,
    fontSize: fontSize.lg,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
});
