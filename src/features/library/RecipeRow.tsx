import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { minutesText } from '@/core/library';
import { PickButton } from '@/ui/PickButton';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { LibraryItem } from './useLibrary';

type RecipeRowProps = {
  item: LibraryItem;
  onOpen: () => void;
  onTogglePick: () => void;
};

/** One recipe as a card: its times and Leon's last note. Tap it to read it, the + to add it to this week. */
export function RecipeRow({
  item: { recipe, note, picked },
  onOpen,
  onTogglePick,
}: RecipeRowProps) {
  return (
    <View style={styles.card}>
      <Pressable
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        onPress={onOpen}
        accessibilityRole="button"
      >
        <Text style={styles.title}>{recipe.title}</Text>
        <Text style={styles.meta}>{minutesText(recipe)}</Text>
        {note !== undefined && (
          <View style={styles.noteRow}>
            <Ionicons name="create-outline" size={14} color={colors.amberText} />
            <Text style={styles.note} numberOfLines={1}>
              {note}
            </Text>
          </View>
        )}
      </Pressable>
      <PickButton picked={picked} title={recipe.title} onPress={onTogglePick} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingRight: spacing.md,
    backgroundColor: colors.surface,
  },
  main: { flex: 1, gap: 2, paddingVertical: spacing.md, paddingLeft: spacing.md },
  pressed: { opacity: 0.6 },
  title: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md + 1,
    lineHeight: 21,
    color: colors.text,
  },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: 1 },
  note: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.amberText },
});
