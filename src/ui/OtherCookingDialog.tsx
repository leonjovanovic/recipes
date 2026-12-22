import { StyleSheet, Text } from 'react-native';

import { ConfirmDialog } from './ConfirmDialog';
import { colors, fonts, fontSize } from './theme';

type OtherCookingDialogProps = {
  other?: { title: string; finished: boolean; stop: () => void };
  visible: boolean;
  /** Goes to the recipe that is still cooking. */
  onOpen: () => void;
  onStopped: () => void;
  onClose: () => void;
};

/** Only one recipe is cooked at a time: go back to the one still cooking, or stop it. */
export function OtherCookingDialog({
  other,
  visible,
  onOpen,
  onStopped,
  onClose,
}: OtherCookingDialogProps) {
  if (!other) return null;
  return (
    <ConfirmDialog
      visible={visible}
      title={other.finished ? 'Not rated yet' : 'Still cooking'}
      cancel={{
        label: 'Stop it',
        tone: 'danger',
        onPress: () => {
          other.stop();
          onStopped();
        },
      }}
      confirm={{
        label: other.finished ? 'Rate it' : 'Go back to it',
        onPress: onOpen,
      }}
      onClose={onClose}
    >
      <Text style={styles.text}>
        {other.finished
          ? `“${other.title}” is cooked, but you haven't said how it was.`
          : `“${other.title}” is still cooking. You can cook one recipe at a time.`}
      </Text>
      <Text style={styles.text}>
        Stopping clears its steps and timers, but it stays in This week.
      </Text>
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
});
