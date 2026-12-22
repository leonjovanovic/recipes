import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import { timeLeft, type CookState, type PlannedStep, type StepStatus } from '@/core/cooking';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { HowList } from '@/ui/HowList';
import { heatText, statusChipText, toolName } from './stepFacts';

type StepsSheetProps = {
  visible: boolean;
  recipe: Recipe;
  planned: readonly PlannedStep[];
  state: CookState;
  now: number;
  onClose: () => void;
  onUndo: (entry: PlannedStep) => void;
  onJump: (entry: PlannedStep) => void;
  onPause: (entry: PlannedStep) => void;
  onPlusMinute: (entry: PlannedStep) => void;
  onMinusMinute: (entry: PlannedStep) => void;
  onReady: (entry: PlannedStep) => void;
};

const MINUTE_MS = 60_000;

const CHIP: Readonly<Record<StepStatus, { backgroundColor: string; color: string }>> = {
  done: { backgroundColor: colors.greenSoft, color: colors.greenText },
  running: { backgroundColor: colors.primarySoft, color: colors.primaryText },
  paused: { backgroundColor: colors.amberSoft, color: colors.amberText },
  timeUp: { backgroundColor: colors.green, color: colors.onPrimary },
  now: { backgroundColor: colors.primary, color: colors.onPrimary },
  waiting: { backgroundColor: colors.neutralSoft, color: colors.neutralText },
  later: { backgroundColor: colors.neutralSoft, color: colors.neutralText },
  prep: { backgroundColor: colors.neutralSoft, color: colors.neutralText },
};

/** Every step in order with where it stands; tap one to unfold it and Undo, Jump here or control its timer. */
export function StepsSheet(props: StepsSheetProps) {
  const [open, setOpen] = useState<number | null>(null);
  const ordered = [...props.planned].sort((a, b) => a.index - b.index);
  return (
    <Modal visible={props.visible} transparent animationType="slide" onRequestClose={props.onClose}>
      <View style={styles.backdrop}>
        <Pressable
          style={styles.dismiss}
          onPress={props.onClose}
          accessibilityLabel="Close all steps"
        />
        <View style={styles.panel}>
          <View style={styles.head}>
            <Text style={styles.title}>All steps</Text>
            <Text style={styles.close} onPress={props.onClose} accessibilityRole="button">
              ✕
            </Text>
          </View>
          <ScrollView contentContainerStyle={styles.list}>
            {ordered.map((entry) => (
              <StepRow
                key={entry.index}
                entry={entry}
                open={open === entry.index}
                onToggle={() => setOpen(open === entry.index ? null : entry.index)}
                {...props}
              />
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

type StepRowProps = StepsSheetProps & { entry: PlannedStep; open: boolean; onToggle: () => void };

function StepRow({ entry, open, onToggle, recipe, state, now, ...actions }: StepRowProps) {
  const chip = CHIP[entry.status];
  const timer =
    entry.status === 'running' || entry.status === 'paused' || entry.status === 'timeUp';
  const canTakeMinute =
    timer && (timeLeft(entry.step, state.get(entry.index), now) ?? 0) > MINUTE_MS;
  return (
    <Pressable onPress={onToggle} style={[styles.row, entry.status === 'now' && styles.rowNow]}>
      <View style={styles.rowTop}>
        <Text style={[styles.chip, chip]}>{statusChipText(entry, state, now)}</Text>
        <Text style={styles.number}>{entry.index + 1}</Text>
      </View>
      <Text style={styles.text}>
        {entry.step.title} {open ? '▴' : '▾'}
      </Text>
      {open && (
        <View style={styles.more}>
          {details(entry, recipe) !== '' && (
            <Text style={styles.meta}>{details(entry, recipe)}</Text>
          )}
          <HowList step={entry.step} small />
          {entry.step.watch && <Text style={styles.meta}>Watch: {entry.step.watch}</Text>}
          {entry.step.why && <Text style={styles.why}>Why: {entry.step.why}</Text>}
          <View style={styles.actions}>
            {entry.status === 'done' && (
              <RowAction label="Undo" onPress={() => actions.onUndo(entry)} />
            )}
            {(entry.status === 'later' || entry.status === 'waiting') && (
              <RowAction label="Jump here" onPress={() => actions.onJump(entry)} />
            )}
            {timer && entry.status !== 'timeUp' && (
              <RowAction
                label={entry.status === 'paused' ? 'Go on' : 'Pause'}
                onPress={() => actions.onPause(entry)}
              />
            )}
            {canTakeMinute && (
              <RowAction label="−1 minute" onPress={() => actions.onMinusMinute(entry)} />
            )}
            {timer && <RowAction label="+1 minute" onPress={() => actions.onPlusMinute(entry)} />}
            {timer && <RowAction label="✓ Done" onPress={() => actions.onReady(entry)} />}
          </View>
        </View>
      )}
    </Pressable>
  );
}

function details(entry: PlannedStep, recipe: Recipe): string {
  return [toolName(entry.step, recipe), heatText(entry.step)].filter(Boolean).join(' · ');
}

function RowAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(42,36,32,0.45)', justifyContent: 'flex-end' },
  dismiss: { flex: 1 },
  panel: {
    maxHeight: '85%',
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: spacing.lg,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg },
  title: { fontFamily: fonts.title, fontSize: fontSize.xl, color: colors.text },
  close: {
    fontFamily: fonts.medium,
    fontSize: fontSize.xl,
    color: colors.text,
    paddingHorizontal: spacing.sm,
  },
  list: { padding: spacing.lg, gap: spacing.sm },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs,
  },
  rowNow: { borderWidth: 2, borderColor: colors.primary },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: {
    overflow: 'hidden',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
  },
  number: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.textMuted },
  text: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, lineHeight: 22, color: colors.text },
  more: { gap: spacing.xs },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.text },
  why: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.greenText },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  action: {
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.primarySoft,
  },
  actionText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.primaryText },
});
