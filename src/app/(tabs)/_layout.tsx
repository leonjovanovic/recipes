import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomTabBar, Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CookingBar } from '@/features/week/CookingBar';
import { colors, fonts } from '@/ui/theme';

const BAR_HEIGHT = 64;
const PILL_WIDTH = 52;
const WEEK_TAB = 'index';

type IconName = ComponentProps<typeof Ionicons>['name'];

/**
 * Bottom navigation: This week (opens first) and Recipes. Back goes to the last tab. While a recipe
 * is being cooked, a bar above the tabs leads back to it (This week shows its big card instead).
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      backBehavior="history"
      tabBar={tabBarWithCooking}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarIconStyle: styles.iconBox,
        tabBarStyle: [
          styles.bar,
          { height: BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom + 6 },
        ],
      }}
    >
      <Tabs.Screen name={WEEK_TAB} options={{ title: 'This week', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="recipes" options={{ title: 'Recipes', tabBarIcon: icon('book') }} />
    </Tabs>
  );
}

function tabBarWithCooking(props: BottomTabBarProps) {
  const onWeek = props.state.routes[props.state.index].name === WEEK_TAB;
  return (
    <>
      {!onWeek && <CookingBar />}
      <BottomTabBar {...props} />
    </>
  );
}

function icon(name: IconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return (
      <View style={[styles.pill, focused && styles.pillOn]}>
        <Ionicons
          name={focused ? name : (`${name}-outline` as IconName)}
          size={20}
          color={focused ? colors.primaryText : colors.textMuted}
        />
      </View>
    );
  };
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopColor: colors.border, paddingTop: 6 },
  label: { fontFamily: fonts.bold, fontSize: 12 },
  iconBox: { width: PILL_WIDTH, height: 28 },
  pill: {
    width: PILL_WIDTH,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillOn: { backgroundColor: colors.sand },
});
