import { StyleSheet, Text, View } from 'react-native';

import type { PlannedStep } from '@/core/cooking';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { HowList } from '@/ui/HowList';
import { heatText, toolName, waitText } from './stepFacts';
import type { CookSession } from './useCookSession';

/** The step to do now: tool, a clear title, numbered actions (with its timer button), why, one big button. */
export function NowStep({ session, entry }: { session: CookSession; entry: PlannedStep }) {
  const { step } = entry;
  const waiting = entry.status === 'waiting';
  const started = session.state.get(entry.index)?.startedAt !== undefined;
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
        timer={waiting ? undefined : started ? 'running' : 'start'}
        onStartTimer={() => session.start(entry)}
      />
      {step.why && <Text style={styles.why}>Why: {step.why}</Text>}
      {waiting ? (
        <Button label="Start now anyway" tone="soft" onPress={() => session.start(entry)} />
      ) : step.handsOff ? (
        <Button
          label={`Start ${step.minutes}-minute timer, next step`}
          onPress={() => session.start(entry)}
        />
      ) : (
        <Button label="Done, next step" onPress={() => session.done(entry)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg - 4,
    borderWidth: 2,
    borderColor: colors.text,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardWaiting: { borderStyle: 'dashed', borderColor: colors.neutralText },
  tool: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 0.4, color: colors.primaryText },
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
