import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { needsAttention, useCloudSync } from '@/data/cloudSyncService';
import { contentNeedsAttention, useSyncStatus } from '@/data/contentSync';
import { colors } from '@/ui/theme';

/** Round button to the Profile. A terracotta dot shows when the backup or the recipe sync needs Leon. */
export function ProfileButton() {
  const { status } = useCloudSync();
  const contentStatus = useSyncStatus();
  const dot = needsAttention(status) || contentNeedsAttention(contentStatus);
  return (
    <Pressable
      onPress={() => router.push('/profile')}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={dot ? 'Profile, something needs you' : 'Profile'}
    >
      <Ionicons name="person-outline" size={22} color={colors.neutralText} />
      {dot && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.neutralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.neutralSoft,
    backgroundColor: colors.primary,
  },
});
