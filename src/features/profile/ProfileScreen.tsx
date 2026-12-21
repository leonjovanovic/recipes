import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { versionText } from '@/data/appVersion';
import { goBackOrHome } from '@/ui/navigation';
import { Screen } from '@/ui/Screen';
import { colors, fonts, fontSize, spacing } from '@/ui/theme';

import { BackupCard } from './BackupCard';
import { RecipesCard } from './RecipesCard';

/** Profile: recipes from GitHub, the cloud backup and the app version; more get their own card later. */
export function ProfileScreen() {
  return (
    <Screen>
      <Pressable
        onPress={goBackOrHome}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Ionicons name="chevron-back" size={26} color={colors.text} />
      </Pressable>
      <Text style={styles.title} accessibilityRole="header">
        Profile
      </Text>
      <RecipesCard />
      <BackupCard />
      <Text style={styles.version}>{versionText()}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 44,
    height: 44,
    marginTop: spacing.sm,
    marginLeft: -spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: -spacing.md,
    fontFamily: fonts.title,
    fontSize: fontSize.xxl,
    color: colors.text,
  },
  version: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
});
