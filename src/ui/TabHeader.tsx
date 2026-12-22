import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, spacing } from './theme';

type TabHeaderProps = {
  title: string;
  dot: boolean;
  /** A word to tap next to the profile button, e.g. Edit. */
  action?: { label: string; description: string; onPress: () => void };
};

/** Title of a tab with the round profile button on the right. A terracotta dot shows when something there needs Leon. */
export function TabHeader({ title, dot, action }: TabHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {action && (
        <Text
          style={styles.action}
          onPress={action.onPress}
          suppressHighlighting
          accessibilityRole="button"
          accessibilityLabel={action.description}
        >
          {action.label}
        </Text>
      )}
      <Pressable
        onPress={() => router.push('/profile')}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={dot ? 'Profile, something needs you' : 'Profile'}
      >
        <Ionicons name="person" size={20} color={colors.primaryText} />
        {dot && <View style={styles.dot} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { flex: 1, fontFamily: fonts.title, fontSize: fontSize.xxl, color: colors.text },
  action: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginRight: spacing.xs,
    fontFamily: fonts.bold,
    fontSize: fontSize.md,
    color: colors.primaryText,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.sand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.primary,
  },
});
