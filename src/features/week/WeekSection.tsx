import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type WeekSectionProps = {
  title: string;
  icon: IconName;
  /** Why nothing here can be started now: a small label with a lock. */
  lock?: string;
  /** One row at the bottom that does this step for all recipes of the section. */
  forAll?: { label: string; onPress: () => void };
  /** The recipes, one row each. */
  children: ReactNode;
};

/** One step of This week as a card: its name, the recipes that are at this step, and "for all". */
export function WeekSection({ title, icon, lock, forAll, children }: WeekSectionProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name={icon} size={20} color={colors.primaryText} />
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        {lock !== undefined && (
          <View style={styles.lock}>
            <Ionicons name="lock-closed" size={12} color={colors.neutralText} />
            <Text style={styles.lockText}>{lock}</Text>
          </View>
        )}
      </View>
      <View style={styles.rows}>{children}</View>
      {forAll && (
        <Pressable
          onPress={forAll.onPress}
          style={({ pressed }) => [styles.forAll, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Ionicons name={icon} size={18} color={colors.primaryText} />
          <Text style={styles.forAllText}>{forAll.label}</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.primaryText} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 2,
    paddingTop: spacing.lg - 2,
    paddingHorizontal: spacing.lg,
  },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 20, color: colors.text },
  lock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.sand,
  },
  lockText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
  rows: { paddingVertical: spacing.xs },
  forAll: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md - 2,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.neutralSoft,
  },
  pressed: { opacity: 0.6 },
  forAllText: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: fontSize.md,
    color: colors.primaryText,
  },
});
