import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { goBackOrHome } from './navigation';
import { colors, fonts, fontSize, spacing } from './theme';

type PageScreenProps = {
  title: string;
  /** Shown instead of the title, e.g. a recipe's timeline. */
  header?: ReactNode;
  subtitle?: string;
  /** Stays under the title while the page scrolls, over the full width (the running timers). */
  pinned?: ReactNode;
  children: ReactNode;
  /** The page's main button: stays at the bottom while the page scrolls. */
  footer?: ReactNode;
  /** What the back arrow does; by default the screen before this one. */
  onBack?: () => void;
  /** A new value starts the page at the top again (e.g. the next part of the kitchen check). */
  scrollKey?: string;
  /**
   * Which part of the page (0 = its first child) stays where it is on the screen when something
   * above it grows or shrinks. Without it, everything below just moves.
   */
  holdStill?: number;
};

/** A page opened from a tab: back arrow and title always on top, the main button always at the bottom. */
export function PageScreen({
  title,
  header,
  subtitle,
  pinned,
  children,
  footer,
  onBack = goBackOrHome,
  scrollKey,
  holdStill,
}: PageScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.top, header !== undefined && styles.topTall]}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        {header ? (
          <View style={styles.titles}>{header}</View>
        ) : (
          <View style={styles.titles}>
            <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
            {subtitle !== undefined && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
        )}
      </View>
      {pinned}
      <ScrollView
        key={scrollKey}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        maintainVisibleContentPosition={
          holdStill === undefined ? undefined : { minIndexForVisible: holdStill }
        }
      >
        {children}
      </ScrollView>
      {footer && <View style={styles.footer}>{footer}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topTall: { alignItems: 'flex-start', gap: 0, paddingRight: spacing.sm },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sand,
  },
  pressed: { opacity: 0.6 },
  titles: { flex: 1 },
  title: { fontFamily: fonts.title, fontSize: fontSize.lg + 3, color: colors.text },
  subtitle: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
