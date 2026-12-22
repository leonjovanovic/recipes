import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Verdict } from '@/core/library';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { VERDICTS } from '@/ui/verdicts';

const ORDER: readonly Verdict[] = ['favourite', 'everyday', 'not-again', 'to-try'];

type RatingButtonProps = { verdict: Verdict; onChange: (verdict: Verdict) => void };

/** What Leon thinks of the recipe; a tap opens the choices, so scrolling never changes it. */
export function RatingButton({ verdict, onChange }: RatingButtonProps) {
  const [open, setOpen] = useState(false);
  const { bottom } = useSafeAreaInsets();
  const close = () => setOpen(false);
  const { label, icon } = VERDICTS[verdict];
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${label}. Tap to change it`}
      >
        <Ionicons name={icon} size={17} color={colors.primaryText} />
        <Text style={styles.buttonText}>{label}</Text>
        <Ionicons name="chevron-down" size={15} color={colors.primaryText} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close">
          <Pressable
            style={[styles.panel, { paddingBottom: bottom + spacing.xl }]}
            onPress={() => undefined}
          >
            <Text style={styles.title}>What do you think of it now?</Text>
            {ORDER.map((choice) => (
              <Pressable
                key={choice}
                onPress={() => {
                  if (choice !== verdict) onChange(choice);
                  close();
                }}
                style={({ pressed }) => [
                  styles.choice,
                  choice === verdict && styles.chosen,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: choice === verdict }}
              >
                <Ionicons name={VERDICTS[choice].icon} size={22} color={colors.primaryText} />
                <View style={styles.texts}>
                  <Text style={styles.label}>{VERDICTS[choice].label}</Text>
                  <Text style={styles.text}>{VERDICTS[choice].text}</Text>
                </View>
                {choice === verdict && (
                  <Ionicons name="checkmark" size={20} color={colors.primaryText} />
                )}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 20,
    paddingHorizontal: spacing.md + 2,
    backgroundColor: colors.sand,
  },
  buttonText: { fontFamily: fonts.bold, fontSize: 14, color: colors.primaryText },
  pressed: { opacity: 0.6 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(42,36,32,0.45)' },
  panel: {
    gap: spacing.md - 2,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingTop: spacing.lg + 4,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },
  title: { marginBottom: 2, fontFamily: fonts.title, fontSize: 22, color: colors.text },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  chosen: { borderColor: colors.primary },
  texts: { flex: 1, gap: 1 },
  label: { fontFamily: fonts.medium, fontSize: fontSize.md + 1, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
});
