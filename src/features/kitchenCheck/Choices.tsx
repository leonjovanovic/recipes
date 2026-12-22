import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

/** One answer button and its colours when chosen. */
export type Choice<Answer extends string> = {
  answer: Answer;
  label: string;
  on: { backgroundColor: string; color: string };
};

type ChoicesProps<Answer extends string> = {
  choices: readonly Choice<Answer>[];
  answer?: Answer;
  onAnswer: (answer: Answer) => void;
};

/** Answer buttons side by side; the chosen one is coloured. */
export function Choices<Answer extends string>({
  choices,
  answer,
  onAnswer,
}: ChoicesProps<Answer>) {
  return (
    <View style={styles.row}>
      {choices.map((choice) => {
        const on = choice.answer === answer;
        return (
          <Pressable
            key={choice.answer}
            onPress={() => onAnswer(choice.answer)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[styles.choice, on && { backgroundColor: choice.on.backgroundColor }]}
          >
            <Text style={[styles.text, on && { color: choice.on.color }]}>{choice.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  choice: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.sm + 2,
    paddingVertical: 9,
    backgroundColor: colors.neutralSoft,
  },
  text: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
});
