import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from './theme';

type DialogTone = 'primary' | 'quiet' | 'danger';

/** A dialog button: "primary" is the main action, "quiet" the way back, "danger" (red) stops or clears something. */
export type DialogButton = { label: string; onPress: () => void; tone?: DialogTone };

const TONES: Readonly<
  Record<DialogTone, { color: string; backgroundColor: string; borderColor: string }>
> = {
  primary: {
    color: colors.onPrimary,
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  quiet: {
    color: colors.neutralText,
    backgroundColor: colors.neutralSoft,
    borderColor: colors.neutralSoft,
  },
  danger: { color: colors.red, backgroundColor: colors.surface, borderColor: colors.red },
};

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  children?: ReactNode;
  cancel: DialogButton;
  confirm: DialogButton;
  onClose: () => void;
  /** Shown under the two buttons, e.g. a small "Delete" link. */
  footer?: ReactNode;
};

/** Centered warm card asking one question, with two buttons side by side. Tapping outside closes it. */
export function ConfirmDialog({
  visible,
  title,
  children,
  cancel,
  confirm,
  onClose,
  footer,
}: ConfirmDialogProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close dialog">
        <Pressable style={styles.card} onPress={() => undefined}>
          <Text style={styles.title}>{title}</Text>
          {children}
          <View style={styles.buttons}>
            <DialogAction button={{ tone: 'quiet', ...cancel }} />
            <DialogAction button={{ tone: 'primary', ...confirm }} />
          </View>
          {footer}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function DialogAction({ button }: { button: DialogButton }) {
  const { color, backgroundColor, borderColor } = TONES[button.tone ?? 'primary'];
  return (
    <Pressable
      onPress={button.onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, borderColor },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, { color }]}>{button.label}</Text>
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
    gap: spacing.lg,
  },
  title: { fontFamily: fonts.title, fontSize: fontSize.xl, color: colors.text },
  buttons: { flexDirection: 'row', gap: spacing.md },
  button: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  pressed: { opacity: 0.85 },
  buttonText: { fontFamily: fonts.bold, fontSize: fontSize.lg, textAlign: 'center' },
});
