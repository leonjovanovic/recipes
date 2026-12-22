import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, spacing } from '@/ui/theme';

type WeekRecipeRowProps = {
  title: string;
  /** The small line under the name: how long it takes, or what's still to do. */
  meta: string;
  /** Not the first row of its section: a thin line above it. */
  line: boolean;
  /** Grey: it can't be started now (tapping still says why). */
  locked?: boolean;
  onOpen: () => void;
  /** While editing: a bin instead of the arrow, and the row itself does nothing. */
  onRemove?: () => void;
};

/** A picked recipe in a section of This week: tap it to open its step. */
export function WeekRecipeRow({
  title,
  meta,
  line,
  locked = false,
  onOpen,
  onRemove,
}: WeekRecipeRowProps) {
  const texts = (
    <View style={styles.main}>
      <Text style={[styles.title, locked && styles.lockedText]}>{title}</Text>
      <Text style={[styles.meta, locked && styles.lockedText]}>{meta}</Text>
    </View>
  );
  if (onRemove) {
    return (
      <View style={[styles.row, line && styles.line]}>
        {texts}
        <Pressable
          style={({ pressed }) => [styles.binBox, pressed && styles.pressed]}
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Take ${title} out of this week`}
        >
          <View style={styles.bin}>
            <Ionicons name="trash-outline" size={19} color={colors.red} />
          </View>
        </Pressable>
      </View>
    );
  }
  return (
    <Pressable
      style={({ pressed }) => [styles.row, line && styles.line, pressed && styles.pressed]}
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${meta}`}
    >
      {texts}
      {!locked && <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 62,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.md - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  line: { borderTopWidth: 1, borderTopColor: colors.border },
  pressed: { opacity: 0.6 },
  main: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  lockedText: { color: colors.disabledText },
  binBox: {
    width: 48,
    height: 48,
    marginRight: -4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bin: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.red,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
