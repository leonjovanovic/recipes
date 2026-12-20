import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ToolAnswer, ToolItem } from '@/core/kitchenCheck';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

const CHOICES: readonly { answer: ToolAnswer; label: string }[] = [
  { answer: 'ready', label: '✓ Ready' },
  { answer: 'wash', label: 'Wash first' },
  { answer: 'missing', label: "Don't have" },
];

const ON: Readonly<Record<ToolAnswer, { backgroundColor: string; color: string }>> = {
  ready: { backgroundColor: colors.green, color: colors.onPrimary },
  wash: { backgroundColor: colors.amberSoft, color: colors.amberText },
  missing: { backgroundColor: colors.primaryText, color: colors.onPrimary },
};

type ToolRowProps = {
  tool: ToolItem;
  answer?: ToolAnswer;
  onAnswer: (answer: ToolAnswer) => void;
};

/** One piece of kitchenware with Ready / Wash first / Don't have. */
export function ToolRow({ tool, answer, onAnswer }: ToolRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.name}>
        {tool.name} <Text style={styles.for}>{usedBy(tool)}</Text>
      </Text>
      <View style={styles.choices}>
        {CHOICES.map((choice) => {
          const on = choice.answer === answer;
          return (
            <Pressable
              key={choice.answer}
              onPress={() => onAnswer(choice.answer)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              style={[styles.choice, on && { backgroundColor: ON[choice.answer].backgroundColor }]}
            >
              <Text style={[styles.choiceText, on && { color: ON[choice.answer].color }]}>
                {choice.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {answer === 'missing' && (
        <Text style={styles.warn}>
          {tool.recipes.map((recipe) => recipe.title).join(' and ')} needs this. Get one, or drop
          the recipe at the top.
        </Text>
      )}
    </View>
  );
}

function usedBy(tool: ToolItem): string {
  return tool.recipes.length === 1 ? tool.recipes[0].title : `${tool.recipes.length} recipes`;
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  name: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  for: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  choices: { flexDirection: 'row', gap: spacing.sm },
  choice: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.sm + 2,
    paddingVertical: 9,
    backgroundColor: colors.neutralSoft,
  },
  choiceText: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
  warn: {
    borderRadius: radius.sm,
    padding: spacing.sm,
    backgroundColor: colors.primarySoft,
    color: colors.primaryText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },
});
