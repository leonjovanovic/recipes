import { useState } from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';

import type { PhotoDetails } from '@/core/productPhoto';

import { PhotoViewer } from './PhotoViewer';
import { colors, radius, spacing } from './theme';

type ProductPhotoButtonProps = { details: PhotoDetails; size: number };

/** A small product photo; tapping it opens the photo full size with the product's details. */
export function ProductPhotoButton({ details, size }: ProductPhotoButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={spacing.xs}
        accessibilityRole="imagebutton"
        accessibilityLabel={`Photo of ${details.name}. Tap to see it big.`}
      >
        <Image
          source={{ uri: details.uri }}
          style={[styles.photo, { width: size, height: size }]}
          resizeMode="contain"
        />
      </Pressable>
      {open && <PhotoViewer details={details} onClose={() => setOpen(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm + 2,
  },
});
