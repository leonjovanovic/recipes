import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { goBackOrHome } from '@/ui/navigation';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';
import { timeOfDay } from '@/ui/timeText';

import { nextOpenKey, prepItems } from './prepItems';
import { PrepRow } from './PrepRow';
import type { CookSession } from './useCookSession';

/**
 * "Before you start": the day-before check, pans to wash and the prep steps, then Start cooking.
 * One row is open at a time with its actions; Done ticks it and opens the next one, unticking opens it.
 */
export function BeforeYouStart({ session }: { session: CookSession }) {
  const [asking, setAsking] = useState(false);
  const items = prepItems(session);
  const [openKey, setOpenKey] = useState(() => nextOpenKey(items));
  const notTicked = items.filter((item) => !item.ticked);
  const start = () => (notTicked.length === 0 ? session.startCooking() : setAsking(true));
  return (
    <>
      <Text style={styles.back} onPress={goBackOrHome} accessibilityRole="button">
        ‹ This week
      </Text>
      <Text style={styles.title}>Before you start</Text>
      <Text style={styles.meta}>
        {session.recipe.title} · {items.length} things · ready ≈ {timeOfDay(session.finishAt)} if
        you start now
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
      <Button label="Start cooking →" onPress={start} />
      <Text style={styles.meta}>
        Ticking a timed step (like thawing) starts its timer. It keeps running while you cook.
      </Text>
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
    </>
  );
}

const styles = StyleSheet.create({
  back: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.neutralText,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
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
