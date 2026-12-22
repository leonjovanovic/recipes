import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { recipeTimeline } from '@/core/recipeTimeline';
import { useWeekPlan } from '@/data/useWeekPlan';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { OtherCookingDialog } from '@/ui/OtherCookingDialog';
import { PageScreen } from '@/ui/PageScreen';
import { RecipeHead } from '@/ui/RecipeHead';
import { RecipeTimeline } from '@/ui/RecipeTimeline';
import { colors, fonts, fontSize } from '@/ui/theme';
import { timeOfDay } from '@/ui/timeText';

import { nextOpenKey, prepItems } from './prepItems';
import { PrepRow } from './PrepRow';
import type { CookSession } from './useCookSession';

/**
 * "Before you start": the day-before check, pans to wash and the prep steps, then Start cooking.
 * Start cooking stays at the bottom, quiet until everything is ticked. One row is open at a time with its actions; Done ticks it and opens the next one, unticking opens it.
 */
export function BeforeYouStart({ session }: { session: CookSession }) {
  const [asking, setAsking] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const items = prepItems(session);
  const week = useWeekPlan();
  const { id, title } = session.recipe;
  const stage = week.stageOf(id);
  const [openKey, setOpenKey] = useState(() => nextOpenKey(items));
  const notTicked = items.filter((item) => !item.ticked);
  const startOrAsk = () => (notTicked.length === 0 ? session.startCooking() : setAsking(true));
  const start = () => (session.other ? setBlocked(true) : startOrAsk());
  return (
    <PageScreen
      title="Before you start"
      header={
        stage && (
          <RecipeTimeline
            recipeId={id}
            timeline={recipeTimeline(
              stage,
              { step: 'cook', word: 'Now' },
              week.leftToBuy([session.recipe]),
            )}
          />
        )
      }
      footer={
        <Button
          label="Start cooking →"
          tone={notTicked.length === 0 ? 'primary' : 'soft'}
          onPress={start}
        />
      }
    >
      <RecipeHead id={id} title={title} />
      {stage && <Text style={styles.heading}>Before you start</Text>}
      <Text style={styles.meta}>
        {items.length} things · ready ≈ {timeOfDay(session.finishAt)} if you start now
      </Text>
      {items.map((item) => (
        <PrepRow
          key={item.key}
          item={item}
          open={item.key === openKey}
          onToggle={() => {
            item.onToggle();
            if (item.ticked && item.step) setOpenKey(item.key);
          }}
          onOpen={() => setOpenKey(item.key === openKey ? undefined : item.key)}
          onDone={() => {
            item.onToggle();
            setOpenKey(nextOpenKey(items, item.key));
          }}
        />
      ))}
      <Text style={styles.meta}>Tap any row to open it again. Done opens the next one.</Text>
      <Text style={styles.meta}>
        Ticking a timed step (like thawing) starts its timer. It keeps running while you cook.
      </Text>
      <OtherCookingDialog
        other={session.other}
        visible={blocked}
        onOpen={session.openOther}
        onStopped={() => {
          setBlocked(false);
          startOrAsk();
        }}
        onClose={() => setBlocked(false)}
      />
      <ConfirmDialog
        visible={asking}
        title={
          notTicked.length === 1 ? '1 thing not ticked' : `${notTicked.length} things not ticked`
        }
        cancel={{ label: 'Not yet', onPress: () => setAsking(false) }}
        confirm={{
          label: 'Start',
          onPress: () => {
            setAsking(false);
            session.startCooking();
          },
        }}
        onClose={() => setAsking(false)}
      >
        {notTicked.map((item) => (
          <Text key={item.key} style={styles.dialogItem}>
            • {item.text}
          </Text>
        ))}
        <Text style={styles.text}>Start cooking anyway?</Text>
      </ConfirmDialog>
    </PageScreen>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: fonts.bold, fontSize: fontSize.md + 1, color: colors.text },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  text: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.text,
  },
  dialogItem: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
});
