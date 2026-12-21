import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { formatAgo } from '@/core/ago';
import {
  runContentSync,
  syncContentIfDue,
  useSyncStatus,
  type SyncStatus,
} from '@/data/contentSync';
import { useDatabase } from '@/data/db';
import { useSetting } from '@/data/settingsRepository';
import { Button } from '@/ui/Button';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

type Tone = 'good' | 'attention' | 'neutral';
type Line = { tone: Tone; title: string; detail?: string; retry?: boolean };

const TONE_COLORS: Readonly<Record<Tone, string>> = {
  good: colors.green,
  attention: colors.primary,
  neutral: colors.doneBlock,
};

/** Profile card for recipes from GitHub: up to date, or what went wrong with a "Try again". Syncs when opened. */
export function RecipesCard() {
  const db = useDatabase();
  const status = useSyncStatus();
  const lastGood = useSetting('lastSyncedAt');
  useEffect(() => {
    syncContentIfDue(db).catch((error: unknown) => console.warn('Recipe sync failed:', error));
  }, [db]);
  const line = statusLine(status, lastGood);
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Recipes</Text>
      <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: TONE_COLORS[line.tone] }]} />
        <Text style={styles.status}>{line.title}</Text>
      </View>
      {line.detail && <Text style={styles.detail}>{line.detail}</Text>}
      {line.retry && (
        <Button
          label="↻ Try again"
          tone="soft"
          onPress={() =>
            void runContentSync(db).catch((error: unknown) =>
              console.warn('Recipe sync failed:', error),
            )
          }
        />
      )}
    </View>
  );
}

function statusLine(status: SyncStatus, lastGood: string | undefined): Line {
  const last = status.last;
  if (status.running || !last) return { tone: 'neutral', title: 'Checking GitHub…' };
  if ('error' in last) {
    const since = lastGood ? ` Last good sync ${formatAgo(Date.now(), Date.parse(lastGood))}.` : '';
    return {
      tone: 'attention',
      title: "Couldn't sync",
      detail: `${last.error} Showing the recipes saved on this phone.${since}`,
      retry: true,
    };
  }
  const { result } = last;
  if (result.skipped.length > 0) {
    const count = result.skipped.length === 1 ? '1 file' : `${result.skipped.length} files`;
    const lines = result.skipped.map((file) => `• ${file.path}: ${file.reason}`).join('\n');
    return {
      tone: 'attention',
      title: `${count} couldn't be read`,
      detail: `${lines}\nThe older version stays on the phone. Fix the file, push, then try again.`,
      retry: true,
    };
  }
  const got =
    result.saved === 0
      ? ''
      : ` Just got ${result.saved} new or changed ${plural(result.saved, 'file')}.`;
  return {
    tone: 'good',
    title: 'Up to date',
    detail: `${result.recipesOnGitHub} recipes and ${result.productsOnGitHub} products from GitHub.${got}`,
  };
}

function plural(count: number, word: string): string {
  return count === 1 ? word : `${word}s`;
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
});
