import { StyleSheet, Text, View } from 'react-native';

import type { ToolAnswer, ToolItem } from '@/core/kitchenCheck';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { Choices, type Choice } from './Choices';

const CHOICES: readonly Choice<ToolAnswer>[] = [
  {
    answer: 'ready',
    label: '✓ Ready',
    on: { backgroundColor: colors.green, color: colors.onPrimary },
  },
  {
    answer: 'wash',
    label: 'Wash first',
    on: { backgroundColor: colors.amberSoft, color: colors.amberText },
  },
  {
    answer: 'missing',
    label: "Don't have",
    on: { backgroundColor: colors.primaryText, color: colors.onPrimary },
  },
];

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
      <Choices choices={CHOICES} answer={answer} onAnswer={onAnswer} />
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
  warn: {
    borderRadius: radius.sm,
    padding: spacing.sm,
    backgroundColor: colors.primarySoft,
    color: colors.primaryText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },
});
