import { StyleSheet, Text } from 'react-native';

import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { colors, fonts, fontSize } from '@/ui/theme';

import type { KitchenStep } from './useKitchenCheck';

const WORDS: Readonly<Record<KitchenStep, { title: string; rest: string }>> = {
  tools: { title: 'Reset kitchenware?', rest: 'Your ingredients and your recipes stay.' },
  food: { title: 'Reset ingredients?', rest: 'Your kitchenware and your recipes stay.' },
};

type ResetDialogProps = {
  visible: boolean;
  step: KitchenStep;
  /** Answers that would be cleared. */
  count: number;
  onReset: () => void;
  onClose: () => void;
};

/** Asks before one page of the kitchen check is cleared. */
export function ResetDialog({ visible, step, count, onReset, onClose }: ResetDialogProps) {
  const answers = count === 1 ? 'your answer' : `your ${count} answers`;
  return (
    <ConfirmDialog
      visible={visible}
      title={WORDS[step].title}
      cancel={{ label: 'Cancel', onPress: onClose }}
      confirm={{ label: 'Reset', onPress: onReset, tone: 'danger' }}
      onClose={onClose}
    >
      <Text style={styles.text}>
        This clears {answers} on this page. {WORDS[step].rest}
      </Text>
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 22, color: colors.text },
});
