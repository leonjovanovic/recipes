import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/ui/Button';
import { PageScreen } from '@/ui/PageScreen';
import { TakeOutDialog } from '@/ui/TakeOutDialog';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

import { BoughtRow } from './BoughtRow';
import { FoodRow } from './FoodRow';
import { RecipeChips } from './RecipeChips';
import { StepTabs } from './StepTabs';
import { ToolRow } from './ToolRow';
import { useKitchenCheck, type KitchenCheck } from './useKitchenCheck';

/** Kitchen check: 1 kitchenware (ready and clean?), 2 ingredients (tick what you have), then the shopping list. */
export function KitchenCheckScreen() {
  const check = useKitchenCheck();
  const onTools = check.step === 'tools';
  if (check.recipes.length === 0) {
    return (
      <PageScreen title="Kitchen check">
        <Text style={styles.hint}>No recipes picked. Add some to This week first.</Text>
      </PageScreen>
    );
  }
  return (
    <PageScreen
      title="Kitchen check"
      subtitle={
        onTools
          ? `${check.tools.length - check.unanswered} of ${check.tools.length} answered`
          : `${check.food.length - check.toBuy.length} of ${check.food.length} at home`
      }
      onBack={check.goBack}
      scrollKey={check.step}
      footer={
        onTools ? (
          <Button
            label={check.toolsDone ? 'Next: ingredients →' : `${check.unanswered} left to answer`}
            onPress={() => check.setStep('food')}
            disabled={!check.toolsDone}
          />
        ) : (
          <Button
            label={
              check.boughtUnanswered > 0
                ? `${check.boughtUnanswered} left to answer`
                : `Make shopping list (${check.toBuy.length} to buy) →`
            }
            onPress={check.finish}
            disabled={check.boughtUnanswered > 0}
          />
        )
      }
    >
      <RecipeChips recipes={check.recipes} onDrop={check.dropRecipe} />
      <StepTabs step={check.step} toolsDone={check.toolsDone} onChange={check.setStep} />
      {onTools ? <Tools check={check} /> : <Ingredients check={check} />}
      <Text style={styles.link} onPress={check.startOver} accessibilityRole="button">
        Start the check over
      </Text>
      <TakeOutDialog {...check.takeOutDialog} />
    </PageScreen>
  );
}

function Tools({ check }: { check: KitchenCheck }) {
  return (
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
    </>
  );
}

function Ingredients({ check }: { check: KitchenCheck }) {
  const asks = check.bought.length > 0;
  return (
    <>
      {asks && (
        <View>
          <Text style={styles.heading}>{check.boughtHeading}</Text>
          <Text style={styles.hint}>Do you still have enough?</Text>
        </View>
      )}
      {check.bought.map((item) => (
        <BoughtRow
          key={item.key}
          item={item}
          answer={check.boughtAnswers.get(item.key)}
          onAnswer={(answer) => check.answerBought(item.key, answer)}
        />
      ))}
      {asks && check.otherFood.length > 0 && <Text style={styles.heading}>Everything else</Text>}
      {check.otherFood.length > 0 && (
        <Text style={styles.hint}>Tick what you already have. Tap a name to see the product.</Text>
      )}
      {check.otherFood.map((item) => (
        <FoodRow
          key={item.key}
          item={item}
          have={check.have.has(item.key)}
          onToggle={() => check.toggleHave(item.key)}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: fonts.title, fontSize: fontSize.lg + 2, color: colors.text },
  hint: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  link: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
    paddingVertical: spacing.sm,
  },
});
