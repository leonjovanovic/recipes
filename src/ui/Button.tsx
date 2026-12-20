import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, fonts, radius } from './theme';

type ButtonTone = 'primary' | 'soft';

const TONES: Readonly<Record<ButtonTone, { backgroundColor: string; color: string }>> = {
  primary: { backgroundColor: colors.primary, color: colors.onPrimary },
  soft: { backgroundColor: colors.primarySoft, color: colors.primaryText },
};

type ButtonProps = {
  label: string;
  onPress: () => void;
  tone?: ButtonTone;
  disabled?: boolean;
};

/** Big rounded button. The label is large and bold, so white on coral stays readable. */
export function Button({ label, onPress, tone = 'primary', disabled = false }: ButtonProps) {
  const { backgroundColor, color } = TONES[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}
      accessibilityRole="button"
    >
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 16,
  },
  label: { fontFamily: fonts.bold, fontSize: fontSize.lg },
});
