import { Pressable, StyleSheet, Text, View } from 'react-native';

import { activeRing, colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import type { KitchenStep } from './useKitchenCheck';

type StepTabsProps = {
  step: KitchenStep;
  toolsDone: boolean;
  onChange: (step: KitchenStep) => void;
};

/** "1 · Kitchenware" and "2 · Ingredients"; step 2 opens once every kitchenware item has an answer. */
export function StepTabs({ step, toolsDone, onChange }: StepTabsProps) {
  return (
    <View style={styles.tabs}>
      <Tab
        label={toolsDone ? '1 · Kitchenware ✓' : '1 · Kitchenware'}
        active={step === 'tools'}
        done={toolsDone && step !== 'tools'}
        onPress={() => onChange('tools')}
      />
      <Tab
        label="2 · Ingredients"
        active={step !== 'tools'}
        done={false}
        onPress={toolsDone ? () => onChange('food') : undefined}
      />
    </View>
  );
}

type TabProps = { label: string; active: boolean; done: boolean; onPress?: () => void };

function Tab({ label, active, done, onPress }: TabProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.tab, done && styles.done, active && styles.active]}
    >
      <Text style={[styles.label, done && styles.doneText, active && styles.activeText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tab: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.sm + 2,
    borderWidth: 2,
    borderColor: colors.neutralSoft,
    paddingVertical: 6,
    backgroundColor: colors.neutralSoft,
  },
  active: activeRing,
  done: { backgroundColor: colors.greenSoft, borderColor: colors.greenSoft },
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
  activeText: { fontFamily: fonts.bold, color: colors.primaryText },
  doneText: { color: colors.greenText },
});
