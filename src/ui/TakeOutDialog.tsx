import { StyleSheet, Text } from 'react-native';

import { ConfirmDialog } from './ConfirmDialog';
import { colors, fonts, fontSize } from './theme';

type TakeOutDialogProps = {
  /** The recipe to take out; undefined = no question. */
  question?: { title: string; cooking: boolean; last: boolean };
  onTakeOut: () => void;
  onClose: () => void;
};

/** Asks before a recipe leaves this week, and says what is lost with it. */
export function TakeOutDialog({ question, onTakeOut, onClose }: TakeOutDialogProps) {
  const cooking = question?.cooking ?? false;
  return (
    <ConfirmDialog
      visible={question !== undefined}
      title={cooking ? 'Stop cooking?' : 'Take out this recipe?'}
      cancel={{ label: cooking ? 'Keep cooking' : 'Keep it', onPress: onClose }}
      confirm={{
        label: cooking ? 'Stop cooking' : 'Take out',
        onPress: onTakeOut,
        tone: 'danger',
      }}
      onClose={onClose}
    >
      <Text style={styles.text}>
        <Text style={styles.bold}>{question?.title}</Text>
        {cooking
          ? ' is still cooking. Taking it out of This week clears its steps and timers.'
          : ' leaves This week. You can add it again from Recipes.'}
      </Text>
      {question?.last && (
        <Text style={styles.text}>
          It&apos;s the last one, so your kitchen check and shopping list are cleared too.
        </Text>
      )}
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
  bold: { fontFamily: fonts.bold },
});
