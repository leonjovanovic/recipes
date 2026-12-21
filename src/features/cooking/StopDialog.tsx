import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type StopDialogProps = {
  visible: boolean;
  title: string;
  onKeep: () => void;
  onNotAgain: () => void;
  onClose: () => void;
};

/** "Stop cooking?": keep it in This week (safe, highlighted), "I didn't like it" (red), or keep cooking. */
export function StopDialog({ visible, title, onKeep, onNotAgain, onClose }: StopDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.card} onPress={() => undefined}>
          <Text style={styles.title}>Stop cooking?</Text>
          <Text style={styles.text}>{title}. Its steps and timers will be cleared.</Text>
          <Choice
            title={
              <View style={styles.titleRow}>
                <Text style={styles.choiceTitle}>Keep it in</Text>
                <View style={styles.weekTag}>
                  <Ionicons name="calendar-outline" size={15} color={colors.text} />
                  <Text style={styles.weekTagText}>This week</Text>
                </View>
              </View>
            }
            text="Cook it another time"
            onPress={onKeep}
          />
          <Choice
            title={<Text style={[styles.choiceTitle, styles.red]}>I didn&apos;t like it</Text>}
            text='Moves it to "Not again"'
            onPress={onNotAgain}
          />
          <Pressable onPress={onClose} accessibilityRole="button" style={styles.keepCooking}>
            <Text style={styles.keepCookingText}>Keep cooking</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type ChoiceProps = { title: ReactNode; text: string; onPress: () => void };

function Choice({ title, text, onPress }: ChoiceProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
    >
      {title}
      <Text style={styles.choiceText}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: 'rgba(42,36,32,0.45)',
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { fontFamily: fonts.title, fontSize: fontSize.xl, color: colors.text },
  text: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.textMuted,
  },
  choice: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 2,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  weekTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.sand,
  },
  weekTagText: { fontFamily: fonts.title, fontSize: fontSize.md, color: colors.text },
  red: { color: colors.red },
  pressed: { backgroundColor: colors.neutralSoft },
  choiceTitle: { fontFamily: fonts.medium, fontSize: fontSize.lg },
  choiceText: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  keepCooking: {
    minHeight: 54,
    borderRadius: radius.md,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepCookingText: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.background },
});
