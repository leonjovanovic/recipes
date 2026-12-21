import { StyleSheet, Text } from 'react-native';

import { versionText } from '@/data/appVersion';
import { PageScreen } from '@/ui/PageScreen';
import { colors, fonts } from '@/ui/theme';

import { BackupCard } from './BackupCard';
import { RecipesCard } from './RecipesCard';

/** Profile: recipes from GitHub, the cloud backup and the app version; more get their own card later. */
export function ProfileScreen() {
  return (
    <PageScreen title="Profile">
      <RecipesCard />
      <BackupCard />
      <Text style={styles.version}>{versionText()}</Text>
    </PageScreen>
  );
}

const styles = StyleSheet.create({
  version: {
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
});
