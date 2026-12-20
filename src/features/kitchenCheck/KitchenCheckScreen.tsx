import { StyleSheet, Text } from 'react-native';

import { Button } from '@/ui/Button';
import { goBackOrHome } from '@/ui/navigation';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

import { FoodRow } from './FoodRow';
import { RecipeChips } from './RecipeChips';
import { StepTabs } from './StepTabs';
import { ToBuyList } from './ToBuyList';
import { ToolRow } from './ToolRow';
import { useKitchenCheck } from './useKitchenCheck';

/** Kitchen check: 1 kitchenware (ready and clean?), 2 ingredients (tick what you have), then what to buy. */
export function KitchenCheckScreen() {
  const check = useKitchenCheck();
  return (
    <Screen>
      <Text style={styles.back} onPress={goBackOrHome} accessibilityRole="button">
        ‹ This week
      </Text>
      <Text style={styles.title}>{check.step === 'toBuy' ? 'To buy' : 'Kitchen check'}</Text>
      {check.recipes.length === 0 ? (
        <Text style={styles.hint}>No recipes picked. Add some to This week first.</Text>
      ) : check.step === 'toBuy' ? (
        <>
          <Text style={styles.hint}>
            {check.toBuy.length} to buy for {check.recipes.length} recipes. The real shopping list
            (by store and aisle, with packs) comes next.
          </Text>
          <ToBuyList items={check.toBuy} />
          <Text
            style={styles.link}
            onPress={() => check.setStep('food')}
            accessibilityRole="button"
          >
            ‹ Back to ingredients
          </Text>
        </>
      ) : (
        <>
          <RecipeChips recipes={check.recipes} onDrop={check.dropRecipe} />
          <StepTabs step={check.step} toolsDone={check.toolsDone} onChange={check.setStep} />
          {check.step === 'tools' ? (
            <>
              <Text style={styles.hint}>Is each one here and clean?</Text>
              {check.tools.map((tool) => (
                <ToolRow
                  key={tool.key}
                  tool={tool}
                  answer={check.toolAnswers.get(tool.key)}
                  onAnswer={(answer) => check.answerTool(tool.key, answer)}
                />
              ))}
              <Button
                label={
                  check.toolsDone ? 'Next: ingredients →' : `Answer all ${check.tools.length} first`
                }
                onPress={() => check.setStep('food')}
                disabled={!check.toolsDone}
              />
            </>
          ) : (
            <>
              <Text style={styles.hint}>
                Tick what you already have. Tap a name to see the product.
              </Text>
              {check.food.map((item) => (
                <FoodRow
                  key={item.key}
                  item={item}
                  have={check.have.has(item.key)}
                  onToggle={() => check.toggleHave(item.key)}
                />
              ))}
              <Button
                label={`Make shopping list (${check.toBuy.length} to buy) →`}
                onPress={() => check.setStep('toBuy')}
              />
            </>
          )}
          <Text style={styles.link} onPress={check.startOver} accessibilityRole="button">
            Start the check over
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    marginTop: spacing.lg,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.neutralText,
  },
  title: { fontFamily: fonts.title, fontSize: fontSize.xxl, color: colors.text },
  hint: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  link: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
    paddingVertical: spacing.sm,
  },
});
