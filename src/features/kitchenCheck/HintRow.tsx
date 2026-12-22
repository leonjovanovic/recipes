import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, spacing } from '@/ui/theme';

const ICON_BOX = 40;

/** What to do on this page, with the round reset icon on the right when there is something to reset. */
export function HintRow({ text, onReset }: { text: string; onReset?: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.text}>{text}</Text>
      {onReset && (
        <Pressable
          onPress={onReset}
          hitSlop={6}
          style={({ pressed }) => [styles.reset, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Reset this page"
        >
          <Ionicons name="refresh" size={20} color={colors.primaryText} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: ICON_BOX, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.textMuted,
  },
  reset: {
    width: ICON_BOX,
    height: ICON_BOX,
    borderRadius: ICON_BOX / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sand,
  },
  pressed: { opacity: 0.6 },
});
