import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { formatAgo } from '@/core/ago';
import { summaryText } from '@/core/cloudSync';
import {
  showSyncChoice,
  signOutOfCloud,
  syncCloud,
  useCloudSync,
  type CloudStatus,
} from '@/data/cloudSyncService';
import { useDatabase } from '@/data/db';
import { useSetting } from '@/data/settingsRepository';
import { useCloudSignIn } from '@/data/useCloudSignIn';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { useNow } from '@/ui/useNow';

const MINUTE_MS = 60_000;

type Tone = 'good' | 'attention' | 'neutral';
type Line = {
  tone: Tone;
  title: string;
  detail?: string;
  action?: { label: string; onPress: () => void } | 'signIn';
};

const TONE_COLORS: Readonly<Record<Tone, string>> = {
  good: colors.green,
  attention: colors.primary,
  neutral: colors.doneBlock,
};

/** Profile card for the cloud backup: status, sign in, "Back up now" only when needed, sign out. */
export function BackupCard() {
  const db = useDatabase();
  const { status } = useCloudSync();
  const account = useSetting('cloudAccount');
  const signIn = useCloudSignIn();
  const now = useNow(MINUTE_MS);
  useEffect(() => {
    void syncCloud(db).catch(() => undefined);
  }, [db]);
  const line = statusLine(status, now, () => void syncCloud(db).catch(() => undefined));

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Backup</Text>
      <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: TONE_COLORS[line.tone] }]} />
        <Text style={styles.status}>{line.title}</Text>
      </View>
      {line.detail && <Text style={styles.detail}>{line.detail}</Text>}
      {line.action === 'signIn' ? (
        <Button
          label={signIn.busy ? 'Opening GitHub…' : 'Sign in with GitHub'}
          disabled={signIn.busy}
          onPress={() => void signIn.signIn()}
        />
      ) : (
        line.action && (
          <Button label={line.action.label} tone="soft" onPress={line.action.onPress} />
        )
      )}
      {signIn.failed && (
        <Text style={styles.error}>GitHub sign-in didn&apos;t work. Try again.</Text>
      )}
      {account && (
        <Text style={styles.note}>
          GitHub: {account.login} ·{' '}
          <Text
            style={styles.link}
            onPress={() => void signOutOfCloud(db)}
            accessibilityRole="button"
          >
            Sign out
          </Text>
        </Text>
      )}
    </View>
  );
}

function statusLine(status: CloudStatus, now: number, backUpNow: () => void): Line {
  const ago = (at: string | null) =>
    at ? `Last backup ${formatAgo(now, Date.parse(at))}.` : 'Nothing backed up yet.';
  switch (status.kind) {
    case 'signedOut':
      return {
        tone: 'attention',
        title: 'Off',
        detail:
          'Your verdicts, notes and This week are only on this phone. Sign in with GitHub to keep a secret backup.',
        action: 'signIn',
      };
    case 'checking':
      return { tone: 'neutral', title: 'Checking…' };
    case 'synced':
      return {
        tone: 'good',
        title: `Backed up ${formatAgo(now, Date.parse(status.at))}`,
        detail: `Saved: ${summaryText(status.summary)}`,
      };
    case 'notSynced':
      return {
        tone: 'attention',
        title: 'Not backed up yet',
        detail: `${ago(status.lastSyncAt)} GitHub didn't answer.`,
        action: { label: 'Back up now', onPress: backUpNow },
      };
    case 'offline':
      return {
        tone: 'attention',
        title: 'Waiting for internet',
        detail: `${ago(status.lastSyncAt)} It backs up by itself when you open the app online.`,
        action: { label: 'Back up now', onPress: backUpNow },
      };
    case 'choose':
      return {
        tone: 'attention',
        title: 'Phone and cloud differ',
        detail: 'Nothing is backed up until you pick one.',
        action: { label: 'Choose', onPress: showSyncChoice },
      };
    case 'loginExpired':
      return {
        tone: 'attention',
        title: 'Signed out',
        detail: 'Your GitHub login is no longer valid. Sign in again to keep backing up.',
        action: 'signIn',
      };
    case 'needsUpdate':
      return {
        tone: 'attention',
        title: 'Update the app',
        detail: 'Your backup is from a newer app version. Install the newest APK to back up.',
      };
  }
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  label: { fontFamily: fonts.bold, fontSize: fontSize.lg, color: colors.text },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  status: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.text },
  detail: { fontFamily: fonts.regular, fontSize: fontSize.md, lineHeight: 21, color: colors.text },
  note: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  link: { fontFamily: fonts.medium, color: colors.neutralText },
  error: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.red },
});
