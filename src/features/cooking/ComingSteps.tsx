import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlannedStep } from '@/core/cooking';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { timeOfDay } from '@/ui/timeText';

import { HowList } from '@/ui/HowList';
import { heatText, toolName } from './stepFacts';
import type { CookSession } from './useCookSession';

const SHOWN = 3;

/** What comes after the current step, in words: grouped under "While …" when a timer runs alongside. */
export function ComingSteps({ session }: { session: CookSession }) {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const shown = all ? session.upcoming : session.upcoming.slice(0, SHOWN);
  if (session.upcoming.length === 0) return null;
  return (
    <View style={styles.wrap}>
      {withHeadings(shown, session.planned).map(({ entry, heading }) => {
        const details = [toolName(entry.step, session.recipe), heatText(entry.step)]
          .filter(Boolean)
          .join(' · ');
        return (
          <View key={entry.index} style={styles.item}>
            {heading && <Text style={styles.group}>{heading}</Text>}
            <Pressable
              onPress={() => setOpen(open === entry.index ? null : entry.index)}
              style={styles.row}
            >
              <Text style={styles.at}>At about {timeOfDay(entry.start)}</Text>
              <Text style={styles.title}>
                {entry.step.title} {open === entry.index ? '▴' : '▾'}
              </Text>
              {open === entry.index && (
                <View style={styles.more}>
                  {details !== '' && <Text style={styles.at}>{details}</Text>}
                  <HowList step={entry.step} small />
                </View>
              )}
            </Pressable>
          </View>
        );
      })}
      {session.upcoming.length > SHOWN && (
        <Text style={styles.toggle} onPress={() => setAll(!all)} accessibilityRole="button">
          {all ? 'Show fewer steps ▴' : `Show all ${session.upcoming.length} coming steps ▾`}
        </Text>
      )}
    </View>
  );
}

function withHeadings(
  entries: readonly PlannedStep[],
  planned: readonly PlannedStep[],
): { entry: PlannedStep; heading?: string }[] {
  return entries.map((entry, index) => {
    const group = groupOf(entry, planned);
    const before = index > 0 ? groupOf(entries[index - 1], planned) : undefined;
    if (group === before) return { entry };
    return { entry, heading: group === 'Then' && index === 0 ? 'Next' : group };
  });
}

function groupOf(entry: PlannedStep, planned: readonly PlannedStep[]): string {
  const alongside = planned.find(
    (other) =>
      other.step.handsOff &&
      other.index !== entry.index &&
      other.start <= entry.start &&
      entry.start < other.end,
  );
  if (!alongside) return 'Then';
  return `While: ${alongside.step.title.toLowerCase()} (until about ${timeOfDay(alongside.end)})`;
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  item: { gap: spacing.sm },
  group: {
    marginTop: spacing.sm,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    color: colors.neutralText,
  },
  row: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, gap: 2 },
  at: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  title: {
    fontFamily: fonts.medium,
    fontSize: fontSize.md + 1,
    lineHeight: 22,
    color: colors.text,
  },
  more: { marginTop: spacing.sm, gap: spacing.sm },
  toggle: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: fontSize.md,
    color: colors.primaryText,
    paddingVertical: spacing.sm,
  },
});
