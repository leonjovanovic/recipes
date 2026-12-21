import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/ui/Button';
import { HowList } from '@/ui/HowList';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { PackStepper } from './PackStepper';
import type { PrepItem } from './prepItems';

type PrepRowProps = {
  item: PrepItem;
  open: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onDone: () => void;
};

/** One "Before you start" row. Open, it shows the step's numbered actions, the why and a Done button. */
export function PrepRow({ item, open, onToggle, onOpen, onDone }: PrepRowProps) {
  const { step } = item;
  if (!step) {
    return (
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.ticked }}
        style={[styles.row, item.ticked && styles.ticked]}
      >
        <Head item={item} />
      </Pressable>
    );
  }
  if (!open) {
    return (
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityHint="Shows what to do"
        style={[styles.row, item.ticked && styles.ticked]}
      >
        <Head item={item} onTick={onToggle} more />
      </Pressable>
    );
  }
  return (
    <View style={[styles.row, styles.card]}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityHint="Closes this row">
        <Head item={item} onTick={item.ticked ? onToggle : onDone} bold />
      </Pressable>
      <HowList step={step} small />
      {item.pack && <PackStepper value={item.pack} />}
      {step.why && <Text style={styles.why}>Why: {step.why}</Text>}
      {item.ticked ? (
        <Button label="Not done yet" tone="soft" onPress={onToggle} />
      ) : (
        <Button
          label={step.handsOff ? `Start ${step.minutes}-minute timer ✓` : 'Done ✓'}
          onPress={onDone}
        />
      )}
    </View>
  );
}

type HeadProps = { item: PrepItem; onTick?: () => void; more?: boolean; bold?: boolean };

/**
 * The tick box, the title, the timer chip and, on a closed row, the › that says it opens.
 * With `onTick` the box is its own button (on the open row it does the same as Done).
 */
function Head({ item, onTick, more = false, bold = false }: HeadProps) {
  const box = (
    <View style={[styles.box, item.ticked && styles.boxOn]}>
      {item.ticked && <Text style={styles.tick}>✓</Text>}
    </View>
  );
  return (
    <View style={styles.head}>
      {onTick ? (
        <Pressable
          onPress={onTick}
          hitSlop={10}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.ticked }}
          accessibilityLabel={item.text}
        >
          {box}
        </Pressable>
      ) : (
        box
      )}
      <Text style={[styles.text, bold && styles.textBold]}>
        {item.text}
        {item.tag && <Text style={styles.tag}> {item.tag}</Text>}
      </Text>
      {item.timer && <Text style={styles.timer}>{item.timer}</Text>}
      {more && <Text style={styles.more}>›</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md },
  ticked: { opacity: 0.6 },
  card: { gap: spacing.md, borderWidth: 2, borderColor: colors.primary },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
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
  textBold: { fontFamily: fonts.bold },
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
  more: { fontFamily: fonts.medium, fontSize: fontSize.lg, color: colors.textMuted },
  why: {
    overflow: 'hidden',
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.amberSoft,
    color: colors.amberText,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
});
