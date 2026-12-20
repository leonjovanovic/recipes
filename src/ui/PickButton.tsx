import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing } from './theme';

type PickButtonProps = {
  picked: boolean;
  onPress: () => void;
  /** Longer words, e.g. "Add to this week" on the recipe page. */
  long?: boolean;
};

/** "+ Add" pill; once picked it shows "✓ This week" and a tap takes the recipe out again. */
export function PickButton({ picked, onPress, long = false }: PickButtonProps) {
  const label = picked ? '✓ This week' : long ? '+ Add to this week' : '+ Add';
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ selected: picked }}
      style={({ pressed }) => [
        styles.pill,
        picked ? styles.picked : styles.open,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, picked ? styles.pickedText : styles.openText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderWidth: 1.5,
  },
  open: { borderColor: colors.primary, backgroundColor: colors.surface },
  picked: { borderColor: colors.primarySoft, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  label: { fontSize: 13 },
  openText: { fontFamily: fonts.bold, color: colors.primaryText },
  pickedText: { fontFamily: fonts.medium, color: colors.primaryText },
});
