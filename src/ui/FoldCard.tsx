import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from './theme';

const TONES = {
  done: { color: colors.greenText, backgroundColor: colors.greenSoft },
  quiet: { color: colors.neutralText, backgroundColor: colors.neutralSoft },
} as const;

type FoldCardProps = {
  title: string;
  /** Green with a tick (things that are done), or quiet sand. */
  tone: 'done' | 'quiet';
  startOpen?: boolean;
  children: ReactNode;
};

/** Things you rarely need, folded away under a list; a tap opens them right there. */
export function FoldCard({ title, tone, startOpen = false, children }: FoldCardProps) {
  const { color, backgroundColor } = TONES[tone];
  const [open, setOpen] = useState(startOpen);
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.header, { backgroundColor }, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        {tone === 'done' && <Ionicons name="checkmark" size={18} color={color} />}
        <Text style={[styles.title, { color }]}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={color} />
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
  },
  pressed: { opacity: 0.6 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.md },
});
