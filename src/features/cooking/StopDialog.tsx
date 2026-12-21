import { Modal, Pressable, StyleSheet, Text } from 'react-native';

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
            title="Keep it in This week"
            text="Cook it another time"
            look={styles.keep}
            titleLook={styles.keepTitle}
            onPress={onKeep}
          />
          <Choice
            title="I didn't like it"
            text='Moves it to "Not again"'
            look={styles.notAgain}
            titleLook={styles.notAgainTitle}
            onPress={onNotAgain}
          />
          <Pressable onPress={onClose} accessibilityRole="button" style={styles.cancel}>
            <Text style={styles.cancelText}>Keep cooking</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type ChoiceProps = {
  title: string;
  text: string;
  look: object;
  titleLook: object;
  onPress: () => void;
};

function Choice({ title, text, look, titleLook, onPress }: ChoiceProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.choice, look, pressed && styles.pressed]}
    >
      <Text style={[styles.choiceTitle, titleLook]}>{title}</Text>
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
  choice: { borderRadius: radius.md, borderWidth: 2, padding: spacing.lg, gap: 2 },
  keep: { backgroundColor: colors.greenSoft, borderColor: colors.green },
  keepTitle: { color: colors.greenText },
  notAgain: { backgroundColor: colors.surface, borderColor: colors.red },
  notAgainTitle: { color: colors.red },
  pressed: { opacity: 0.8 },
  choiceTitle: { fontFamily: fonts.bold, fontSize: fontSize.lg },
  choiceText: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  cancel: {
    minHeight: 54,
    borderRadius: radius.md,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.background },
});
