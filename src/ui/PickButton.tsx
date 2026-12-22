import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, spacing } from './theme';

type PickButtonProps = {
  picked: boolean;
  /** The recipe's name, for the screen reader. */
  title: string;
  onPress: () => void;
};

/** A round "+"; once picked it says "✓ This week" and a tap takes the recipe out again. */
export function PickButton({ picked, title, onPress }: PickButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={
        picked ? `${title} is in this week. Tap to take it out` : `Add ${title} to this week`
      }
      style={({ pressed }) => [picked ? styles.picked : styles.add, pressed && styles.pressed]}
    >
      {picked ? (
        <Text style={styles.pickedText}>✓ This week</Text>
      ) : (
        <Ionicons name="add" size={24} color={colors.primaryText} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  add: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  picked: {
    alignSelf: 'center',
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.greenSoft,
  },
  pressed: { opacity: 0.6 },
  pickedText: { fontFamily: fonts.bold, fontSize: 13, color: colors.greenText },
});
