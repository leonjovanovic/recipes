import { StyleSheet, Text, View } from 'react-native';

import { timerBase, type PlannedStep } from '@/core/cooking';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { HowList } from '@/ui/HowList';
import { heatText, toolName, waitText } from './stepFacts';
import type { CookSession } from './useCookSession';

/** The step to do now: tool, a clear title, numbered actions (with its timer button), why, one big button. A missed "Before you start" step also has "Already done". */
export function NowStep({ session, entry }: { session: CookSession; entry: PlannedStep }) {
  const { step } = entry;
  const waiting = entry.status === 'waiting';
  const own = session.state.get(entry.index);
  const timerRuns = timerBase(step, own) !== undefined;
  const tool = toolName(step, session.recipe);
  const heat = heatText(step);
  const label = [tool, heat].filter(Boolean).join(' · ');
  return (
    <View style={[styles.card, waiting && styles.cardWaiting]}>
      {label !== '' && <Text style={styles.tool}>{label.toUpperCase()}</Text>}
      <Text style={styles.title}>{step.title}</Text>
      {waiting && (
        <View style={styles.wait}>
          <Text style={styles.waitText}>{waitText(entry, session.planned)}</Text>
        </View>
      )}
      <HowList
        step={step}
        timer={timerHint(step, waiting, timerRuns)}
        onStartTimer={() => session.startTimer(entry)}
      />
      {step.why && <Text style={styles.why}>Why: {step.why}</Text>}
      <MainButton session={session} entry={entry} waiting={waiting} timerRuns={timerRuns} />
      {step.phase === 'prep' && (
        <Button label="Already done" tone="soft" onPress={() => session.alreadyDone(entry)} />
      )}
    </View>
  );
}

/**
 * The timer button inside the list is only for optional timers. A required timer is started by the
 * main button, so the list doesn't offer it a second time.
 */
function timerHint(
  step: PlannedStep['step'],
  waiting: boolean,
  timerRuns: boolean,
): 'start' | 'running' | undefined {
  if (waiting || !step.timer) return undefined;
  if (timerRuns) return 'running';
  return step.timerOptional ? 'start' : undefined;
}

type MainButtonProps = {
  session: CookSession;
  entry: PlannedStep;
  waiting: boolean;
  timerRuns: boolean;
};

/**
 * The step's one big button. A required timer is part of it ("Start 9-minute timer, next step");
 * an optional timer never is: then it's "Done, next step", and the timer button sits in the list.
 */
function MainButton({ session, entry, waiting, timerRuns }: MainButtonProps) {
  const { step } = entry;
  if (waiting)
    return <Button label="Start now anyway" tone="soft" onPress={() => session.start(entry)} />;
  const requiredTimer = step.timer && !step.timerOptional;
  if (step.handsOff) {
    return requiredTimer ? (
      <Button
        label={`Start ${step.minutes}-minute timer, next step`}
        onPress={() => session.start(entry)}
      />
    ) : (
      <Button label="Done, next step" onPress={() => session.start(entry)} />
    );
  }
  if (requiredTimer && !timerRuns) {
    return (
      <Button label={`Start ${step.minutes}-minute timer`} onPress={() => session.start(entry)} />
    );
  }
  return <Button label="Done, next step" onPress={() => session.done(entry)} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 4,
    borderWidth: 2,
    borderColor: colors.primary,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardWaiting: { borderStyle: 'dashed', borderColor: colors.neutralText },
  tool: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.4, color: colors.label },
  title: { fontFamily: fonts.title, fontSize: 25, lineHeight: 30, color: colors.text },
  wait: { backgroundColor: colors.amberSoft, borderRadius: radius.md, padding: spacing.md },
  waitText: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.amberText,
  },
  why: {
    overflow: 'hidden',
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm + 1,
    lineHeight: 20,
    color: colors.greenText,
  },
});
