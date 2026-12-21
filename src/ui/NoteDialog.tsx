import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { ConfirmDialog } from './ConfirmDialog';
import { colors, fonts, fontSize, radius, spacing } from './theme';

type NoteDialogProps = {
  visible: boolean;
  title: string;
  hint: string;
  onDone: (note: string) => void;
  onClose: () => void;
};

/** Asks for an optional note: Skip saves nothing, Save keeps what was typed. */
export function NoteDialog({ visible, title, hint, onDone, onClose }: NoteDialogProps) {
  const [note, setNote] = useState('');
  return (
    <ConfirmDialog
      visible={visible}
      title={title}
      cancel={{ label: 'Skip', onPress: () => onDone('') }}
      confirm={{ label: 'Save', onPress: () => onDone(note) }}
      onClose={onClose}
    >
      <Text style={styles.hint}>{hint}</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Optional"
        placeholderTextColor={colors.textMuted}
        multiline
        style={styles.input}
      />
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  hint: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
  input: {
    minHeight: 90,
    textAlignVertical: 'top',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.text,
  },
});
