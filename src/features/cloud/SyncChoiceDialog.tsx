import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { isEmptyProgress, summaryText, type ProgressSummary } from '@/core/cloudSync';
import { decideLater, replaceCloudWithPhone, restoreFromCloud } from '@/data/cloudSyncService';
import { useDatabase } from '@/data/db';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type Confirm = 'replaceCloud' | 'replacePhone';

type SyncChoiceDialogProps = { visible: boolean; phone: ProgressSummary; cloud: ProgressSummary };

/**
 * Popup when the cloud has progress the phone doesn't know: phone empty → Restore / Start fresh,
 * otherwise Keep this phone / Use cloud. Anything that deletes progress asks once more.
 * Decide later hides it; nothing syncs until a pick.
 */
export function SyncChoiceDialog({ visible, phone, cloud }: SyncChoiceDialogProps) {
  const db = useDatabase();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const phoneIsEmpty = isEmptyProgress(phone);

  function run(action: () => Promise<void>) {
    setConfirm(null);
    action().catch(() => undefined);
  }
  const chooseCloud = () =>
    phoneIsEmpty ? run(() => restoreFromCloud(db)) : setConfirm('replacePhone');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={decideLater}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {confirm ? (
            <>
              <Text style={styles.title}>
                {confirm === 'replaceCloud' ? 'Replace the cloud backup?' : 'Replace this phone?'}
              </Text>
              <Text style={styles.message}>
                {confirm === 'replaceCloud'
                  ? `The cloud backup (${summaryText(cloud)}) is replaced with this phone. This can't be undone.`
                  : `This phone's progress (${summaryText(phone)}) is replaced with the cloud backup. This can't be undone.`}
              </Text>
              <View style={styles.row}>
                <View style={styles.grow}>
                  <Button label="Cancel" tone="soft" onPress={() => setConfirm(null)} />
                </View>
                <View style={styles.grow}>
                  <Button
                    label="Replace"
                    onPress={() =>
                      run(() =>
                        confirm === 'replaceCloud'
                          ? replaceCloudWithPhone(db)
                          : restoreFromCloud(db),
                      )
                    }
                  />
                </View>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.title}>
                {phoneIsEmpty ? 'Your cloud backup' : 'Phone and cloud differ'}
              </Text>
              <Text style={styles.message}>
                {phoneIsEmpty
                  ? "The cloud has progress this phone doesn't have."
                  : 'Pick the one to keep. The other is replaced.'}
              </Text>
              <View style={styles.row}>
                <Side label="This phone" summary={phone} />
                <Side label="Cloud" summary={cloud} />
              </View>
              {phoneIsEmpty ? (
                <>
                  <Button label="Restore from cloud" onPress={chooseCloud} />
                  <Button
                    label="Start fresh"
                    tone="soft"
                    onPress={() => setConfirm('replaceCloud')}
                  />
                </>
              ) : (
                <View style={styles.row}>
                  <View style={styles.grow}>
                    <Button
                      label="Keep this phone"
                      tone="soft"
                      onPress={() => setConfirm('replaceCloud')}
                    />
                  </View>
                  <View style={styles.grow}>
                    <Button label="Use cloud" tone="soft" onPress={chooseCloud} />
                  </View>
                </View>
              )}
              <Pressable accessibilityRole="button" onPress={decideLater} style={styles.later}>
                <Text style={styles.laterText}>Decide later</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

function Side({ label, summary }: { label: string; summary: ProgressSummary }) {
  return (
    <View style={styles.side}>
      <Text style={styles.sideLabel}>{label}</Text>
      <Text style={styles.sideValue}>{summaryText(summary)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(42,36,32,0.45)',
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.title,
    fontSize: fontSize.xl,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    lineHeight: 21,
    color: colors.textMuted,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1 },
  side: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  sideLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.textMuted },
  sideValue: {
    fontFamily: fonts.medium,
    fontSize: fontSize.sm,
    lineHeight: 18,
    color: colors.text,
  },
  later: { alignSelf: 'center', padding: spacing.sm },
  laterText: { fontFamily: fonts.bold, fontSize: fontSize.sm, color: colors.textMuted },
});
