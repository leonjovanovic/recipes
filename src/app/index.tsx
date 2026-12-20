import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

/** Start screen placeholder until the first feature exists. */
export default function HomeRoute() {
  return (
    <Screen>
      <Text style={styles.title}>Cookbook</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginTop: spacing.xl,
    fontSize: fontSize.xxl,
    fontFamily: fonts.title,
    color: colors.text,
  },
});
