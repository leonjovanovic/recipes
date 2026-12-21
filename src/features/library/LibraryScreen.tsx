import { StyleSheet, Text, View } from 'react-native';

import { formatAgo } from '@/core/ago';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, radius, spacing } from '@/ui/theme';

import { FilterTabs } from './FilterTabs';
import { ProfileButton } from './ProfileButton';
import { RecipeRow } from './RecipeRow';
import { ThisWeekBox } from './ThisWeekBox';
import { useLibrary, type SyncNotice } from './useLibrary';

/** Start screen: this week's recipes on top, then all recipes to add from. */
export function LibraryScreen() {
  const library = useLibrary();
  const notAgain = library.filter === 'not-again';
  return (
    <Screen>
      <View style={styles.titleRow}>
        <Text style={styles.title}>This week</Text>
        <ProfileButton />
      </View>
      <ThisWeekBox
        week={library.week}
        stage={library.stage}
        cookingId={library.cookingId}
        toBuyCount={library.toBuyCount}
        onShoppingList={library.openShoppingList}
        onOpen={library.openRecipe}
        onCook={library.openCook}
        onRemove={library.togglePick}
        onKitchenCheck={library.openKitchenCheck}
      />
      <Text style={styles.heading}>Your recipes</Text>
      {notAgain ? (
        <Text style={styles.subheading}>Not again</Text>
      ) : (
        <FilterTabs active={library.filter} counts={library.counts} onChange={library.setFilter} />
      )}
      {library.notice && <Notice notice={library.notice} />}
      {library.list.length === 0 && !library.syncing && (
        <Text style={styles.empty}>No recipes here yet.</Text>
      )}
      {library.list.map((item) => (
        <RecipeRow
          key={item.recipe.id}
          item={item}
          onOpen={() => library.openRecipe(item.recipe.id)}
          onTogglePick={() => library.togglePick(item)}
        />
      ))}
      <Text style={styles.footer}>
        <Text
          style={styles.link}
          onPress={() => library.setFilter(notAgain ? 'all' : 'not-again')}
          accessibilityRole="button"
        >
          {notAgain ? '‹ Back to all' : `Not again (${library.counts['not-again']}) ›`}
        </Text>
        {'   ·   '}
        <Text
          style={styles.link}
          onPress={library.syncing ? undefined : library.sync}
          accessibilityRole="button"
        >
          {syncText(library.syncing, library.lastSyncedAt)}
        </Text>
      </Text>
    </Screen>
  );
}

function Notice({ notice }: { notice: SyncNotice }) {
  const tone =
    notice.tone === 'error'
      ? styles.noticeError
      : notice.tone === 'warn'
        ? styles.noticeWarn
        : styles.noticeInfo;
  return <Text style={[styles.notice, tone]}>{notice.text}</Text>;
}

function syncText(syncing: boolean, lastSyncedAt: string | undefined): string {
  if (syncing) return 'Syncing…';
  if (!lastSyncedAt) return 'Not synced yet ↻';
  return `Synced ${formatAgo(Date.now(), Date.parse(lastSyncedAt))} ↻`;
}

const styles = StyleSheet.create({
  titleRow: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  heading: {
    marginTop: spacing.sm,
    fontFamily: fonts.title,
    fontSize: fontSize.xl,
    color: colors.text,
  },
  subheading: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted },
  empty: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  footer: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  link: { fontFamily: fonts.medium, color: colors.neutralText },
  notice: {
    borderRadius: radius.sm,
    padding: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
  },
  noticeInfo: { backgroundColor: colors.neutralSoft, color: colors.neutralText },
  noticeWarn: { backgroundColor: colors.primarySoft, color: colors.primaryText },
  noticeError: { backgroundColor: colors.primarySoft, color: colors.red },
});
