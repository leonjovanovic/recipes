import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WeekStage } from '@/core/week';
import { colors, fonts, fontSize } from '@/ui/theme';

const CIRCLE = 48;
const STOP_WIDTH = 108;

type Stop = {
  stage: WeekStage;
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
};

const STOPS: readonly Stop[] = [
  { stage: 'picking', label: 'Kitchen check', icon: 'restaurant' },
  { stage: 'shopping', label: 'Shop', icon: 'basket' },
  { stage: 'cooking', label: 'Cook', icon: 'flame' },
];

type StopState = 'done' | 'now' | 'later';

const LOOKS: Readonly<
  Record<StopState, { circle: string; icon: string; word: string; wordColor: string }>
> = {
  done: {
    circle: colors.greenSoft,
    icon: colors.greenText,
    word: 'Change',
    wordColor: colors.primaryText,
  },
  now: { circle: colors.text, icon: colors.background, word: 'Now', wordColor: colors.text },
  later: {
    circle: colors.neutralSoft,
    icon: colors.textMuted,
    word: 'Later',
    wordColor: colors.textMuted,
  },
};

type WeekStopsProps = {
  stage: WeekStage;
  /** Opens a stop's page. Stops without a page (Cook) aren't in here. */
  onOpen: Partial<Readonly<Record<WeekStage, () => void>>>;
};

/** The road of the week: Kitchen check → Shop → Cook. A done stop has a tick and opens its page again. */
export function WeekStops({ stage, onOpen }: WeekStopsProps) {
  const current = STOPS.findIndex((stop) => stop.stage === stage);
  return (
    <View style={styles.row}>
      <View style={styles.road}>
        {STOPS.slice(1).map((stop, index) => (
          <View key={stop.stage} style={[styles.line, index < current && styles.lineDone]} />
        ))}
      </View>
      {STOPS.map((stop, index) => (
        <StopButton
          key={stop.stage}
          stop={stop}
          state={index < current ? 'done' : index === current ? 'now' : 'later'}
          onPress={index <= current ? onOpen[stop.stage] : undefined}
        />
      ))}
    </View>
  );
}

type StopButtonProps = { stop: Stop; state: StopState; onPress?: () => void };

function StopButton({ stop, state, onPress }: StopButtonProps) {
  const look = LOOKS[state];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.stop, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${stop.label}, ${state}`}
    >
      <View style={[styles.circle, { backgroundColor: look.circle }]}>
        <Ionicons name={stop.icon} size={22} color={look.icon} />
        {state === 'done' && (
          <View style={styles.badge}>
            <Ionicons name="checkmark" size={12} color={colors.onPrimary} />
          </View>
        )}
      </View>
      <Text style={[styles.label, state === 'now' && styles.bold]}>{stop.label}</Text>
      <Text style={[styles.word, state === 'done' && styles.bold, { color: look.wordColor }]}>
        {look.word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  road: {
    position: 'absolute',
    top: CIRCLE / 2 - 1,
    left: STOP_WIDTH / 2,
    right: STOP_WIDTH / 2,
    flexDirection: 'row',
  },
  line: { flex: 1, height: 2, backgroundColor: colors.doneBlock },
  lineDone: { backgroundColor: colors.green },
  stop: { width: STOP_WIDTH, alignItems: 'center' },
  pressed: { opacity: 0.6 },
  circle: {
    width: CIRCLE + 10,
    height: CIRCLE + 10,
    marginTop: -5,
    borderRadius: CIRCLE / 2 + 5,
    borderWidth: 5,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -5,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fonts.medium, fontSize: 14, textAlign: 'center', color: colors.text },
  bold: { fontFamily: fonts.bold },
  word: { fontFamily: fonts.regular, fontSize: fontSize.sm },
});
