import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from './theme';

/** A dialog button: "primary" is the coral main action, "quiet" the way back. */
export type DialogButton = { label: string; onPress: () => void; tone?: 'primary' | 'quiet' };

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
  const primary = button.tone === 'primary';
  return (
    <Pressable
      onPress={button.onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.quiet,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.buttonText, primary ? styles.primaryText : styles.quietText]}>
        {button.label}
      </Text>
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
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  primary: { backgroundColor: colors.primary },
  quiet: { backgroundColor: colors.neutralSoft },
  pressed: { opacity: 0.85 },
  buttonText: { fontFamily: fonts.bold, fontSize: fontSize.lg, textAlign: 'center' },
  primaryText: { color: colors.onPrimary },
  quietText: { color: colors.neutralText },
});
