import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { Verdict } from '@/core/library';
import { goBackOrHome } from '@/ui/navigation';
import { NoteDialog } from '@/ui/NoteDialog';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { CookSession } from './useCookSession';

const CHOICES: readonly { verdict: Verdict; title: string; text: string; ask: string }[] = [
  {
    verdict: 'favourite',
    title: 'Favourite',
    text: 'Loved it, make again',
    ask: 'What did you love about it?',
  },
  {
    verdict: 'everyday',
    title: 'Everyday',
    text: 'Good and easy, a regular',
    ask: 'Anything to remember for next time?',
  },
  {
    verdict: 'not-again',
    title: 'Not again',
    text: 'Goes to the archive',
    ask: "What didn't you like?",
  },
];

/** End of cooking: "How was it?", then an optional note; sets the verdict and takes the recipe out of this week. */
export function FinishView({ session }: { session: CookSession }) {
  const [chosen, setChosen] = useState<(typeof CHOICES)[number] | null>(null);
  return (
    <>
      <Text style={styles.title}>Enjoy! How was it?</Text>
      <Text style={styles.meta}>
        {session.recipe.title} · cooked in {session.cookedMinutes} min
      </Text>
      {CHOICES.map((choice) => (
        <Pressable
          key={choice.verdict}
          onPress={() => setChosen(choice)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
        >
          <Text style={styles.choiceTitle}>{choice.title}</Text>
          <Text style={styles.meta}>{choice.text}</Text>
        </Pressable>
      ))}
      {session.recipe.keeps && <Text style={styles.meta}>Lunch boxes: {session.recipe.keeps}</Text>}
      <Text style={styles.link} onPress={goBackOrHome} accessibilityRole="button">
        Ask me later
      </Text>
      <NoteDialog
        visible={chosen !== null}
        title={chosen?.ask ?? ''}
        hint="A few words help Claude find better recipes for you. You can skip this."
        onDone={(note) => {
          if (chosen) session.finish(chosen.verdict, note);
          setChosen(null);
        }}
        onClose={() => setChosen(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.xl,
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  meta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  choice: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 2,
  },
  pressed: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  choiceTitle: { fontFamily: fonts.medium, fontSize: fontSize.lg, color: colors.text },
  link: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    color: colors.neutralText,
    paddingVertical: spacing.sm,
  },
});
