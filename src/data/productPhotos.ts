import { Directory, File, Paths } from 'expo-file-system';

import type { Product } from '@/core/content';
import {
  photoDetails,
  photoFileName,
  unusedPhotoFiles,
  type PhotoDetails,
} from '@/core/productPhoto';

const PHOTO_DIR = new Directory(Paths.document, 'product-photos');

/**
 * Saves every product's photo on the phone (after each Sync), so the lists show them offline, and
 * deletes photos no product needs any more. A photo that fails to download is tried again at the
 * next Sync; until then the row shows it from the web.
 */
export async function savePhotos(products: readonly Product[]): Promise<void> {
  PHOTO_DIR.create({ idempotent: true, intermediates: true });
  const missing = products.flatMap((product) => {
    const name = photoFileName(product);
    if (!name || !product.photo) return [];
    const file = new File(PHOTO_DIR, name);
    return file.exists ? [] : [{ url: product.photo, file }];
  });
  await Promise.allSettled(
    missing.map(({ url, file }) => File.downloadFileAsync(url, file, { idempotent: true })),
  );
  const saved = PHOTO_DIR.list().map((item) => item.name);
  for (const name of unusedPhotoFiles(saved, products)) new File(PHOTO_DIR, name).delete();
}

/**
 * A product's photo and details for the photo view, the photo from the saved file (or the web
 * while it isn't saved yet). Undefined when the product has no photo.
 */
export function productPhotoDetails(product: Product): PhotoDetails | undefined {
  const name = photoFileName(product);
  if (!name || !product.photo) return undefined;
  const file = new File(PHOTO_DIR, name);
  return photoDetails(product, file.exists ? file.uri : product.photo);
}
