import { StyleSheet, Text } from 'react-native';

import { ConfirmDialog } from './ConfirmDialog';
import { colors, fonts, fontSize } from './theme';

type TakeOutDialogProps = {
  /** The recipe Leon wants to take out while cooking it; undefined = no question. */
  title?: string;
  onStop: () => void;
  onClose: () => void;
};

/** "Stop cooking?" when a recipe being cooked is taken out of this week. */
export function TakeOutDialog({ title, onStop, onClose }: TakeOutDialogProps) {
  return (
    <ConfirmDialog
      visible={title !== undefined}
      title="Stop cooking?"
      cancel={{ label: 'Keep cooking', onPress: onClose }}
      confirm={{ label: 'Stop cooking', onPress: onStop, tone: 'danger' }}
      onClose={onClose}
    >
      <Text style={styles.text}>
        You are cooking “{title}”. Taking it out of This week clears its steps and timers.
      </Text>
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
});
