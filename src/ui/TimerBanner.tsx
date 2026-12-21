import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSlideDownStyle } from './motion';
import { colors, fonts, fontSize, radius, spacing } from './theme';

type TimerBannerProps = { title: string; body: string; onClose: () => void };

/** Small white card that slides in at the top when a timer runs out: what happened, what to do now, and ✕. */
export function TimerBanner({ title, body, onClose }: TimerBannerProps) {
  const insets = useSafeAreaInsets();
  const slide = useSlideDownStyle();
  return (
    <Animated.View
      style={[styles.wrap, { top: insets.top + spacing.xs }, slide]}
      accessibilityLiveRegion="assertive"
    >
      <View style={styles.card}>
        <View style={styles.bell}>
          <Ionicons name="notifications-outline" size={18} color={colors.primaryText} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.body}>{body}</Text>
        </View>
        <Pressable
          onPress={onClose}
          hitSlop={spacing.md}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.sm, right: spacing.sm, zIndex: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    elevation: 3,
  },
  bell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  body: { fontFamily: fonts.bold, fontSize: fontSize.md, color: colors.text },
  close: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
