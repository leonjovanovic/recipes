import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { Verdict } from '@/core/library';
import { useNeedsAttention } from '@/data/useNeedsAttention';
import { FoldCard } from '@/ui/FoldCard';
import { Screen } from '@/ui/Screen';
import { TabHeader } from '@/ui/TabHeader';
import { TakeOutDialog } from '@/ui/TakeOutDialog';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';
import { VERDICTS } from '@/ui/verdicts';

import { RecipeRow } from './RecipeRow';
import { useLibrary, type Library } from './useLibrary';

const SECTIONS: readonly Verdict[] = ['to-try', 'favourite', 'everyday'];

/** Recipes tab: every recipe in the section of Leon's verdict. "Not again" is folded at the bottom, empty sections are left out. */
export function LibraryScreen() {
  const library = useLibrary();
  const notAgain = library.sections['not-again'];
  return (
    <Screen>
      <TabHeader title="Recipes" dot={useNeedsAttention()} />
      {library.empty && (
        <Text style={styles.empty}>
          {library.syncing ? 'Getting your recipes…' : 'No recipes here yet.'}
        </Text>
      )}
      {SECTIONS.filter((verdict) => library.sections[verdict].length > 0).map((verdict) => (
        <View key={verdict} style={styles.section}>
          <View style={styles.header}>
            <Ionicons name={VERDICTS[verdict].icon} size={20} color={colors.primaryText} />
            <Text style={styles.title} accessibilityRole="header">
              {VERDICTS[verdict].section}
            </Text>
            <Text style={styles.count}>{library.sections[verdict].length}</Text>
          </View>
          <Rows library={library} verdict={verdict} />
        </View>
      ))}
      {notAgain.length > 0 && (
        <FoldCard title={`Not again (${notAgain.length})`} tone="quiet">
          <Rows library={library} verdict="not-again" />
        </FoldCard>
      )}
      <TakeOutDialog {...library.takeOutDialog} />
    </Screen>
  );
}

function Rows({ library, verdict }: { library: Library; verdict: Verdict }) {
  return library.sections[verdict].map((item) => (
    <RecipeRow
      key={item.recipe.id}
      item={item}
      onOpen={() => library.openRecipe(item.recipe.id)}
      onTogglePick={() => library.togglePick(item)}
    />
  ));
}

const styles = StyleSheet.create({
  empty: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted },
  section: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md - 2, minHeight: 30 },
  title: { fontFamily: fonts.title, fontSize: 21, color: colors.text },
  count: {
    minWidth: 24,
    overflow: 'hidden',
    borderRadius: 12,
    paddingHorizontal: 7,
    backgroundColor: colors.sand,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    lineHeight: 22,
    textAlign: 'center',
    color: colors.primaryText,
  },
});
