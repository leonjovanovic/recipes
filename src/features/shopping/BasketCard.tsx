import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type BasketCardProps = {
  title: string;
  startOpen: boolean;
  /** The ticked things, to untick one. */
  children: ReactNode;
};

/** Everything ticked, folded away under the list so only what's left is on screen. */
export function BasketCard({ title, startOpen, children }: BasketCardProps) {
  const [open, setOpen] = useState(startOpen);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Ionicons name="checkmark" size={18} color={colors.greenText} />
        <Text style={styles.title}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.greenText} />
      </Pressable>
      {open && children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  header: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.greenSoft,
  },
  pressed: { opacity: 0.6 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.greenText },
});
