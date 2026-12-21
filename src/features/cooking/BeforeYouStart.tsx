import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { clockText, timeLeft } from '@/core/cooking';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { timeOfDay } from '@/ui/timeText';

import type { CookSession } from './useCookSession';

type Item = {
  key: string;
  text: string;
  tag?: string;
  ticked: boolean;
  timer?: string;
  onToggle: () => void;
};

/** "Before you start": the day-before check, pans to wash, and the prep steps, then Start cooking. */
export function BeforeYouStart({ session }: { session: CookSession }) {
  const [asking, setAsking] = useState(false);
  const items = prepItems(session);
  const open = items.filter((item) => !item.ticked);
  const start = () => (open.length === 0 ? session.startCooking() : setAsking(true));
  return (
    <>
      <Text style={styles.title}>Before you start</Text>
      <Text style={styles.meta}>
        {session.recipe.title} · {items.length} things · ready ≈ {timeOfDay(session.finishAt)} if
        you start now
      </Text>
      {items.map((item) => (
        <Pressable
          key={item.key}
          onPress={item.onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.ticked }}
          style={[styles.row, item.ticked && styles.rowTicked]}
        >
          <View style={[styles.box, item.ticked && styles.boxOn]}>
            {item.ticked && <Text style={styles.tick}>✓</Text>}
          </View>
          <Text style={styles.text}>
            {item.text}
            {item.tag && <Text style={styles.tag}> {item.tag}</Text>}
          </Text>
          {item.timer && <Text style={styles.timer}>{item.timer}</Text>}
        </Pressable>
      ))}
      <Button label="Start cooking →" onPress={start} />
      <Text style={styles.meta}>
        Ticking a timed step (like thawing) starts its timer. It keeps running while you cook.
      </Text>
      <ConfirmDialog
        visible={asking}
        title={open.length === 1 ? '1 thing not ticked' : `${open.length} things not ticked`}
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
        {open.map((item) => (
          <Text key={item.key} style={styles.dialogItem}>
            • {item.text}
          </Text>
        ))}
        <Text style={styles.text}>Start cooking anyway?</Text>
      </ConfirmDialog>
    </>
  );
}

function prepItems(session: CookSession): Item[] {
  const { recipe, phases, ticks, state, now } = session;
  const ahead = phases.ahead.map((index) => ({
    key: `ahead:${index}`,
    text: recipe.steps[index].title,
    tag: 'did you?',
    ticked: ticks.has(`ahead:${index}`),
    onToggle: () => session.toggleTick(`ahead:${index}`),
  }));
  const wash = session.washTools.map((tool) => ({
    key: `wash:${tool.key}`,
    text: `Wash: ${tool.name}`,
    tag: 'from your kitchen check',
    ticked: ticks.has(`wash:${tool.key}`),
    onToggle: () => session.toggleTick(`wash:${tool.key}`),
  }));
  const prep = phases.prep.map((index) => {
    const step = recipe.steps[index];
    const own = state.get(index);
    const left = step.handsOff ? timeLeft(step, own, now) : undefined;
    return {
      key: `prep:${index}`,
      text: step.title,
      ticked: own?.doneAt !== undefined || own?.startedAt !== undefined,
      timer:
        left !== undefined
          ? left > 0
            ? clockText(left)
            : 'ready'
          : step.handsOff
            ? `${step.minutes} min`
            : undefined,
      onToggle: () => session.togglePrepStep(index),
    };
  });
  return [...ahead, ...wash, ...prep];
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.sm,
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  rowTicked: { opacity: 0.6 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.green, borderColor: colors.green },
  tick: { color: colors.onPrimary, fontFamily: fonts.bold, fontSize: fontSize.md },
  text: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.text,
  },
  tag: { fontFamily: fonts.medium, fontSize: 12, color: colors.amberText },
  timer: {
    overflow: 'hidden',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    backgroundColor: colors.primarySoft,
    color: colors.primaryText,
    fontFamily: fonts.bold,
    fontSize: fontSize.md,
  },
  dialogItem: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
});
