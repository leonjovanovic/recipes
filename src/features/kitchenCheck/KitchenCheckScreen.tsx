import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/ui/Button';
import { PageScreen } from '@/ui/PageScreen';
import { RecipeHead } from '@/ui/RecipeHead';
import { RecipeTimeline } from '@/ui/RecipeTimeline';
import { colors, fonts, fontSize } from '@/ui/theme';

import { BoughtRow } from './BoughtRow';
import { FoodRow } from './FoodRow';
import { HintRow } from './HintRow';
import { RecipeLegend } from './RecipeLegend';
import { ResetDialog } from './ResetDialog';
import { StepTabs } from './StepTabs';
import { ToolRow } from './ToolRow';
import { useKitchenCheck, type KitchenCheck } from './useKitchenCheck';

/** Kitchen check of one recipe (with its timeline) or of all new ones: 1 kitchenware (ready and clean?), 2 ingredients (tick what you have). */
export function KitchenCheckScreen({ recipeId }: { recipeId?: string }) {
  const check = useKitchenCheck(recipeId);
  const [asking, setAsking] = useState(false);
  const onTools = check.step === 'tools';
  const onReset = check.resetCount > 0 ? () => setAsking(true) : undefined;
  if (check.recipes.length === 0) {
    return (
      <PageScreen title="Kitchen check">
        <Text style={styles.hint}>Nothing to check. Add a recipe to This week first.</Text>
      </PageScreen>
    );
  }
  return (
    <PageScreen
      title="Kitchen check"
      header={
        check.only &&
        check.timeline && <RecipeTimeline recipeId={check.only.id} timeline={check.timeline} />
      }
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
            label={finishLabel(check)}
            onPress={check.finish}
            disabled={check.boughtUnanswered > 0}
          />
        )
      }
    >
      {check.only ? (
        <RecipeHead id={check.only.id} title={check.only.title} />
      ) : (
        <RecipeLegend recipes={check.recipes} badges={check.badges} />
      )}
      <StepTabs step={check.step} toolsDone={check.toolsDone} onChange={check.setStep} />
      {onTools ? (
        <Tools check={check} onReset={onReset} />
      ) : (
        <Ingredients check={check} onReset={onReset} />
      )}
      <ResetDialog
        visible={asking}
        step={check.step}
        count={check.resetCount}
        onReset={() => {
          check.reset();
          setAsking(false);
        }}
        onClose={() => setAsking(false)}
      />
    </PageScreen>
  );
}

function finishLabel({ only, boughtUnanswered, nothingToBuy, toBuy }: KitchenCheck): string {
  if (boughtUnanswered > 0) return `${boughtUnanswered} left to answer`;
  if (nothingToBuy) return 'Nothing to buy: ready to cook →';
  return only ? `Make shopping list (${toBuy.length} to buy) →` : `Done, ${toBuy.length} to buy →`;
}

type PartProps = { check: KitchenCheck; onReset?: () => void };

function Tools({ check, onReset }: PartProps) {
  return (
    <>
      <HintRow text="Is each one here and clean?" onReset={onReset} />
      {check.tools.map((tool) => (
        <ToolRow
          key={tool.key}
          tool={tool}
          badges={check.badges}
          answer={check.toolAnswers.get(tool.key)}
          onAnswer={(answer) => check.answerTool(tool.key, answer)}
        />
      ))}
    </>
  );
}

function Ingredients({ check, onReset }: PartProps) {
  const asks = check.bought.length > 0;
  return (
    <>
      {asks && (
        <View>
          <Text style={styles.heading}>{check.boughtHeading}</Text>
          <HintRow text="Do you still have enough?" onReset={onReset} />
        </View>
      )}
      {check.bought.map((item) => (
        <BoughtRow
          key={item.key}
          item={item}
          badges={check.badges}
          answer={check.boughtAnswers.get(item.key)}
          onAnswer={(answer) => check.answerBought(item.key, answer)}
        />
      ))}
      {asks && check.otherFood.length > 0 && <Text style={styles.heading}>Everything else</Text>}
      {check.otherFood.length > 0 && (
        <HintRow
          text="Tick what you already have. Tap a name to see the product."
          onReset={asks ? undefined : onReset}
        />
      )}
      {check.otherFood.map((item) => (
        <FoodRow
          key={item.key}
          item={item}
          badges={check.badges}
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
});
