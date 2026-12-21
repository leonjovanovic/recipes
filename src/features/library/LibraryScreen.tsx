import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

import { FilterTabs } from './FilterTabs';
import { ProfileButton } from './ProfileButton';
import { RecipeRow } from './RecipeRow';
import { ThisWeekBox } from './ThisWeekBox';
import { useLibrary } from './useLibrary';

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
    </Screen>
  );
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
});
