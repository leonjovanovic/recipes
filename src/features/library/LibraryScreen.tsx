import { StyleSheet, Text } from 'react-native';

import { useNeedsAttention } from '@/data/useNeedsAttention';
import { Screen } from '@/ui/Screen';
import { TabHeader } from '@/ui/TabHeader';
import { TakeOutDialog } from '@/ui/TakeOutDialog';
import { colors, fonts, fontSize } from '@/ui/theme';

import { FilterTabs } from './FilterTabs';
import { RecipeRow } from './RecipeRow';
import { useLibrary } from './useLibrary';

/** Recipes tab: all recipes with filters, to read and to add to this week. */
export function LibraryScreen() {
  const library = useLibrary();
  const notAgain = library.filter === 'not-again';
  return (
    <Screen>
      <TabHeader title="Recipes" dot={useNeedsAttention()} />
      {notAgain ? (
        <Text style={styles.subheading}>Not again</Text>
      ) : (
        <FilterTabs active={library.filter} counts={library.counts} onChange={library.setFilter} />
      )}
      {library.list.length === 0 && (
        <Text style={styles.empty}>
          {library.syncing ? 'Getting your recipes…' : 'No recipes here yet.'}
        </Text>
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
      </Text>
      <TakeOutDialog {...library.takeOutDialog} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subheading: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.textMuted },
  empty: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  footer: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  link: { fontFamily: fonts.medium, color: colors.neutralText },
});
