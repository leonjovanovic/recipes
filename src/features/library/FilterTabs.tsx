import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FILTER_TABS, type LibraryFilter } from '@/core/library';
import { activeRing, colors, fonts, fontSize, radius, spacing } from '@/ui/theme';
import { verdictLabel } from '@/ui/VerdictPill';

type FilterTabsProps = {
  active: LibraryFilter;
  counts: Readonly<Record<LibraryFilter, number>>;
  onChange: (filter: LibraryFilter) => void;
};

/** All / To try / Favourite / Everyday, with how many recipes each shows. */
export function FilterTabs({ active, counts, onChange }: FilterTabsProps) {
  return (
    <View style={styles.tabs}>
      {FILTER_TABS.map((filter) => {
        const on = filter === active;
        const label = filter === 'all' ? 'All' : verdictLabel(filter);
        return (
          <Pressable
            key={filter}
            onPress={() => onChange(filter)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[styles.tab, on && styles.tabOn]}
          >
            <Text style={[styles.label, on && styles.labelOn]}>
              {label} {counts[filter]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tab: {
    borderRadius: radius.sm + 2,
    paddingHorizontal: spacing.md,
    borderWidth: 2,
    borderColor: colors.neutralSoft,
    paddingVertical: 5,
    backgroundColor: colors.neutralSoft,
  },
  tabOn: activeRing,
  label: { fontFamily: fonts.medium, fontSize: fontSize.sm, color: colors.neutralText },
  labelOn: { fontFamily: fonts.bold, color: colors.primaryText },
});
