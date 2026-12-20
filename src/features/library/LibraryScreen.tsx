import { StyleSheet, Text, View } from 'react-native';

import type { Recipe } from '@/core/content';
import { formatAgo } from '@/core/ago';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { useLibrary, type SyncNotice } from './useLibrary';

/** Plain recipe list with Sync. The real Library design comes as its own step. */
export function LibraryScreen() {
  const { recipes, lastSyncedAt, syncing, notice, sync } = useLibrary();
  return (
    <Screen>
      <Text style={styles.title}>Recipes</Text>
      <Text style={styles.status}>{statusText(syncing, lastSyncedAt)}</Text>
      {notice && <Notice notice={notice} />}
      {recipes.length === 0 && !syncing && (
        <Text style={styles.empty}>No recipes on this phone yet. Tap Sync.</Text>
      )}
      {recipes.map((recipe) => (
        <RecipeRow key={recipe.id} recipe={recipe} />
      ))}
      <Button label={syncing ? 'Syncing…' : 'Sync'} onPress={sync} disabled={syncing} />
    </Screen>
  );
}

function RecipeRow({ recipe }: { recipe: Recipe }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowTitle}>{recipe.title}</Text>
      <Text style={styles.rowMeta}>
        {recipe.minutes.total} min · {recipe.portions} portions
      </Text>
    </View>
  );
}

function Notice({ notice }: { notice: SyncNotice }) {
  const tone = notice.tone === 'error' ? styles.noticeError : styles.noticeWarn;
  return <Text style={[styles.notice, tone]}>{notice.text}</Text>;
}

function statusText(syncing: boolean, lastSyncedAt: string | undefined): string {
  if (syncing) return 'Syncing…';
  if (!lastSyncedAt) return 'Not synced yet';
  return `Last synced ${formatAgo(Date.now(), Date.parse(lastSyncedAt))}`;
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.xl,
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  status: {
    marginTop: -spacing.sm,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  empty: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  rowTitle: { fontFamily: fonts.medium, fontSize: fontSize.lg, color: colors.text },
  rowMeta: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  notice: {
    borderRadius: radius.sm,
    padding: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },
  noticeWarn: { backgroundColor: colors.primarySoft, color: colors.primaryText },
  noticeError: { backgroundColor: colors.primarySoft, color: colors.red },
});
