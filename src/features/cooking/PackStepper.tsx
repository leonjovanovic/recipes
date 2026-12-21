import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PACK_MINUTES_RANGE } from '@/core/packMinutes';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { PackStepperValue } from './prepItems';

/** "Minutes on the bag [−] 10 [+]" and what the timer becomes, inside a prep row. */
export function PackStepper({ value }: { value: PackStepperValue }) {
  const { min, max } = PACK_MINUTES_RANGE;
  const less = value.minus === 0 ? 'same as the bag' : `${value.minus} less than the bag`;
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>Minutes on the bag</Text>
        <StepButton
          label="−"
          name="One minute less"
          disabled={value.minutes <= min}
          onPress={() => value.onChange(value.minutes - 1)}
        />
        <Text style={styles.value}>{value.minutes}</Text>
        <StepButton
          label="+"
          name="One minute more"
          disabled={value.minutes >= max}
          onPress={() => value.onChange(value.minutes + 1)}
        />
      </View>
      <Text style={styles.note}>
        The timer will be <Text style={styles.bold}>{value.timerMinutes} min</Text> ({less}).
        Remembered for this product next time.
      </Text>
    </View>
  );
}

type StepButtonProps = { label: string; name: string; disabled: boolean; onPress: () => void };

function StepButton({ label, name, disabled, onPress }: StepButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm + 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  label: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.primaryText },
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.sm + 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  buttonText: { fontFamily: fonts.bold, fontSize: fontSize.xl, color: colors.primaryText },
  value: {
    minWidth: 36,
    textAlign: 'center',
    fontFamily: fonts.title,
    fontSize: fontSize.xl + 2,
    color: colors.text,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 19,
    color: colors.textMuted,
  },
  bold: { fontFamily: fonts.bold, color: colors.text },
});
