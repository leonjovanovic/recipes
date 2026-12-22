import { StyleSheet, Text } from 'react-native';

import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { colors, fonts, fontSize } from '@/ui/theme';

type CheckFirstDialogProps = {
  visible: boolean;
  /** Names of this week's recipes without a kitchen check. */
  titles: readonly string[];
  onCheck: () => void;
  onShop: () => void;
  onClose: () => void;
};

/** Before shopping: some recipes aren't checked yet, so their things aren't on the list. */
export function CheckFirstDialog({
  visible,
  titles,
  onCheck,
  onShop,
  onClose,
}: CheckFirstDialogProps) {
  const one = titles.length === 1;
  return (
    <ConfirmDialog
      visible={visible}
      title="Check the kitchen first?"
      cancel={{ label: 'Shop now', onPress: onShop }}
      confirm={{ label: 'Check first', onPress: onCheck }}
      onClose={onClose}
    >
      <Text style={styles.text}>
        {one ? "This recipe isn't checked yet:" : `${titles.length} recipes aren't checked yet:`}
      </Text>
      <Text style={[styles.text, styles.bold]}>
        {titles.map((title) => `• ${title}`).join('\n')}
      </Text>
      <Text style={styles.text}>
        If you check {one ? 'it' : 'them'} now, you can buy everything in one trip.
      </Text>
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
  bold: { fontFamily: fonts.bold },
});
