import { Image, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PhotoDetails } from '@/core/productPhoto';

import { colors, fonts, fontSize, radius, spacing } from './theme';

type PhotoViewerProps = { details: PhotoDetails; onClose: () => void };

/** A product photo over the whole screen, with its English name, Spanish label, note and link. */
export function PhotoViewer({ details, onClose }: PhotoViewerProps) {
  const insets = useSafeAreaInsets();
  const link = details.link;
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <Pressable
          onPress={onClose}
          hitSlop={spacing.md}
          style={styles.close}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <View style={styles.photoBox}>
          <Image source={{ uri: details.uri }} style={styles.photo} resizeMode="contain" />
        </View>
        <Text style={styles.name}>{details.name}</Text>
        <Text style={styles.label}>
          <Text style={styles.bold}>Label: </Text>
          {details.label}
        </Text>
        {details.note && <Text style={styles.note}>{details.note}</Text>}
        {link && (
          <Pressable
            onPress={() => void Linking.openURL(link.url)}
            style={styles.linkButton}
            accessibilityRole="link"
          >
            <Text style={styles.linkText}>{link.text}</Text>
          </Pressable>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  close: { alignSelf: 'flex-end', padding: spacing.xs },
  closeText: { fontSize: 26, color: colors.textMuted },
  photoBox: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.sm },
  photo: { width: '100%', aspectRatio: 1 },
  name: {
    fontFamily: fonts.title,
    fontSize: fontSize.xl - 2,
    color: colors.text,
    marginTop: spacing.lg,
  },
  label: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.text,
    marginTop: spacing.sm,
  },
  bold: { fontFamily: fonts.bold },
  note: {
    fontFamily: fonts.regular,
    fontSize: fontSize.md - 1,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  linkButton: {
    marginTop: 'auto',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md + 2,
    alignItems: 'center',
  },
  linkText: { fontFamily: fonts.medium, fontSize: fontSize.md, color: colors.primaryText },
});
