import { Modal, Pressable, StyleSheet, Text } from 'react-native';

import { Button } from '@/ui/Button';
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
          <Button label="Keep cooking" onPress={onClose} />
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
  choice: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 2,
  },
  keep: { borderColor: colors.green },
  keepTitle: { color: colors.greenText },
  notAgain: { borderColor: colors.redLine },
  notAgainTitle: { color: colors.red },
  pressed: { backgroundColor: colors.neutralSoft },
  choiceTitle: { fontFamily: fonts.medium, fontSize: fontSize.lg },
  choiceText: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
});
