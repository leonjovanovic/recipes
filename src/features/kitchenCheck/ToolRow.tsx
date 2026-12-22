import { StyleSheet, Text, View } from 'react-native';

import type { ToolAnswer, ToolItem } from '@/core/kitchenCheck';
import type { RecipeBadge } from '@/core/recipeBadges';
import { RecipeDots } from '@/ui/RecipeDots';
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
  badges: ReadonlyMap<string, RecipeBadge>;
  answer?: ToolAnswer;
  onAnswer: (answer: ToolAnswer) => void;
};

/** One piece of kitchenware with Ready / Wash first / Don't have. */
export function ToolRow({ tool, badges, answer, onAnswer }: ToolRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.top}>
        <Text style={styles.name}>{tool.name}</Text>
        <RecipeDots recipes={tool.recipes} badges={badges} />
      </View>
      <Choices choices={CHOICES} answer={answer} onAnswer={onAnswer} />
      {answer === 'missing' && (
        <Text style={styles.warn}>
          {tool.recipes.map((recipe) => recipe.title).join(' and ')} needs this. Get one, or take
          the recipe out on This week.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  top: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  warn: {
    borderRadius: radius.sm,
    padding: spacing.sm,
    backgroundColor: colors.primarySoft,
    color: colors.primaryText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },
});
