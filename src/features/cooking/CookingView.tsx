import { useEffect, useState } from 'react';
import { StyleSheet, Text, Vibration, View } from 'react-native';

import { timeLeft } from '@/core/cooking';
import { goBackOrHome } from '@/ui/navigation';
import { Button } from '@/ui/Button';
import { NoteDialog } from '@/ui/NoteDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { timeOfDay } from '@/ui/timeText';

import { ComingSteps } from './ComingSteps';
import { NowStep } from './NowStep';
import { StepsSheet } from './StepsSheet';
import { StopDialog } from './StopDialog';
import { RunningNow } from './RunningNow';
import type { CookSession } from './useCookSession';

const TIME_UP_BUZZ = [0, 400, 200, 400, 200, 400];

/** The cooking screen: timers on top, the step to do now, what comes next, Stop cooking at the very bottom. */
export function CookingView({ session }: { session: CookSession }) {
  const [sheet, setSheet] = useState(false);
  const [stopping, setStopping] = useState<'ask' | 'note' | null>(null);
  const timeUpCount = session.timers.filter(
    (entry) =>
      entry.status !== 'paused' &&
      (timeLeft(entry.step, session.state.get(entry.index), session.now) ?? 1) <= 0,
  ).length;
  useEffect(() => {
    if (timeUpCount > 0) Vibration.vibrate(TIME_UP_BUZZ);
  }, [timeUpCount]);
  const current = session.current;
  return (
    <>
      <View style={styles.top}>
        <Text style={styles.link} onPress={goBackOrHome} accessibilityRole="button">
          ‹ This week
        </Text>
        <Text style={styles.meta}>ready at about {timeOfDay(session.finishAt)}</Text>
      </View>
      <Text style={styles.recipe}>{session.recipe.title}</Text>
      <RunningNow
        items={session.timers}
        state={session.state}
        now={session.now}
        onReady={session.done}
        onPause={session.pause}
        onPlusMinute={session.plusMinute}
        onMinusMinute={session.minusMinute}
      />
      <View style={styles.stepHead}>
        <Text style={styles.heading}>
          {current
            ? `Step ${session.stepNumber} of ${session.stepCount} · do this now`
            : session.allDone
              ? 'All steps done'
              : 'Waiting for the timers'}
        </Text>
        <Text style={styles.allSteps} onPress={() => setSheet(true)} accessibilityRole="button">
          ☰ All steps
        </Text>
      </View>
      {current ? (
        <NowStep session={session} entry={current} />
      ) : session.allDone ? (
        <Text style={styles.waitAll}>Every step is done. Serve it when you&apos;re ready.</Text>
      ) : (
        <Text style={styles.waitAll}>
          Nothing to do right now. Tap ✓ on a timer when it&apos;s done.
        </Text>
      )}
      <ComingSteps session={session} />
      {session.allDone && (
        <Button label="Done cooking → How was it?" onPress={session.doneCooking} />
      )}
      <Text style={styles.stop} onPress={() => setStopping('ask')} accessibilityRole="button">
        ■ Stop cooking
      </Text>
      <StepsSheet
        visible={sheet}
        recipe={session.recipe}
        planned={session.planned}
        state={session.state}
        now={session.now}
        onClose={() => setSheet(false)}
        onUndo={session.undo}
        onJump={(entry) => {
          session.jump(entry);
          setSheet(false);
        }}
        onPause={session.pause}
        onPlusMinute={session.plusMinute}
        onMinusMinute={session.minusMinute}
        onReady={session.done}
      />
      <StopDialog
        visible={stopping === 'ask'}
        title={session.recipe.title}
        onKeep={() => {
          setStopping(null);
          session.stop(false, '');
        }}
        onNotAgain={() => setStopping('note')}
        onClose={() => setStopping(null)}
      />
      <NoteDialog
        visible={stopping === 'note'}
        title="Why didn't you like it?"
        hint="A few words help Claude find better recipes for you. You can skip this."
        onDone={(note) => {
          setStopping(null);
          session.stop(true, note);
        }}
        onClose={() => setStopping(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  top: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  link: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.neutralText,
    paddingVertical: spacing.xs,
  },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  recipe: {
    marginTop: -spacing.sm,
    fontFamily: fonts.title,
    fontSize: fontSize.lg + 2,
    color: colors.text,
  },
  stepHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heading: { flex: 1, fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.neutralText },
  allSteps: {
    overflow: 'hidden',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    backgroundColor: colors.neutralSoft,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    color: colors.text,
  },
  waitAll: {
    fontFamily: fonts.medium,
    fontSize: fontSize.lg,
    lineHeight: 24,
    color: colors.text,
    textAlign: 'center',
  },
  stop: {
    marginTop: spacing.xl,
    textAlign: 'center',
    borderWidth: 1.5,
    borderColor: colors.redLine,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.red,
  },
});
