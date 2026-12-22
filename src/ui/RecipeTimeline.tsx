import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { RecipeStep, Timeline, TimelineStop } from '@/core/recipeTimeline';

import { stepPage } from './navigation';
import { colors, fonts, fontSize } from './theme';

const SIZE = 38;

const STOPS: readonly {
  step: RecipeStep;
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
}[] = [
  { step: 'check', label: 'Kitchen check', icon: 'restaurant' },
  { step: 'shop', label: 'Shop', icon: 'basket' },
  { step: 'cook', label: 'Cook', icon: 'flame' },
];

const LOOKS: Readonly<
  Record<TimelineStop['state'], { circle: string; ring: string; icon: string; word: string }>
> = {
  done: {
    circle: colors.greenSoft,
    ring: colors.greenSoft,
    icon: colors.greenText,
    word: colors.primaryText,
  },
  now: {
    circle: colors.surface,
    ring: colors.primary,
    icon: colors.primaryText,
    word: colors.primaryText,
  },
  later: {
    circle: colors.neutralSoft,
    ring: colors.neutralSoft,
    icon: colors.textMuted,
    word: colors.textMuted,
  },
};

/** The road Kitchen check → Shop → Cook of one recipe, at the top of its pages. A ring means "you are here", a tick "done"; tapping a stop opens that step of the same recipe. */
export function RecipeTimeline({ recipeId, timeline }: { recipeId: string; timeline: Timeline }) {
  return (
    <View style={styles.row}>
      <View style={styles.road}>
        <View style={[styles.line, timeline.check.state === 'done' && styles.lineDone]} />
        <View style={[styles.line, timeline.shop.state === 'done' && styles.lineDone]} />
      </View>
      {STOPS.map(({ step, label, icon }) => (
        <Stop
          key={step}
          label={label}
          icon={icon}
          stop={timeline[step]}
          onPress={() => router.replace(stepPage(step, recipeId))}
        />
      ))}
    </View>
  );
}

type StopProps = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  stop: TimelineStop;
  onPress: () => void;
};

function Stop({ label, icon, stop, onPress }: StopProps) {
  const look = LOOKS[stop.state];
  const now = stop.state === 'now';
  return (
    <Pressable
      onPress={onPress}
      disabled={!stop.open || now}
      style={({ pressed }) => [styles.stop, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityState={{ selected: now, disabled: !stop.open }}
      accessibilityLabel={`${label}, ${stop.word}`}
    >
      <View style={[styles.circle, { backgroundColor: look.circle, borderColor: look.ring }]}>
        <Ionicons name={icon} size={18} color={look.icon} />
        {stop.state === 'done' && (
          <View style={styles.badge}>
            <Ionicons name="checkmark" size={11} color={colors.onPrimary} />
          </View>
        )}
      </View>
      <Text style={[styles.label, now && styles.labelNow]} numberOfLines={1}>
        {label}
      </Text>
      <Text
        style={[styles.word, stop.state !== 'later' && styles.bold, { color: look.word }]}
        numberOfLines={1}
      >
        {stop.word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  road: {
    position: 'absolute',
    top: SIZE / 2 - 1,
    left: '16.66%',
    right: '16.66%',
    flexDirection: 'row',
  },
  line: { flex: 1, height: 2, marginHorizontal: 28, backgroundColor: colors.doneBlock },
  lineDone: { backgroundColor: colors.green },
  stop: { flex: 1, alignItems: 'center' },
  pressed: { opacity: 0.6 },
  circle: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    marginBottom: 5,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -7,
    bottom: -6,
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  labelNow: { fontFamily: fonts.bold, color: colors.primaryText },
  word: { fontFamily: fonts.regular, fontSize: fontSize.sm },
  bold: { fontFamily: fonts.bold },
});
