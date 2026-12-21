import type { Product } from './content';
import { productLinkText } from './productText';

/**
 * File name of a product's saved photo: its id plus a short code of the photo link, so a changed
 * photo link gets a new file. Undefined when the product has no photo.
 */
export function photoFileName(product: Pick<Product, 'id' | 'photo'>): string | undefined {
  return product.photo ? `${product.id}-${shortCode(product.photo)}.img` : undefined;
}

/** Saved photo files that no product needs any more (product gone or its photo changed). */
export function unusedPhotoFiles(
  saved: readonly string[],
  products: readonly Pick<Product, 'id' | 'photo'>[],
): string[] {
  const wanted = new Set(products.map(photoFileName));
  return saved.filter((name) => !wanted.has(name));
}

/** What the full-size photo view shows for a product. */
export type PhotoDetails = {
  readonly uri: string;
  readonly name: string;
  readonly label: string;
  readonly note?: string;
  readonly link?: { readonly url: string; readonly text: string };
};

/** The photo view's details for a product whose photo is at `uri`. */
export function photoDetails(product: Product, uri: string): PhotoDetails {
  return {
    uri,
    name: product.name,
    label: product.label,
    note: product.note,
    link: product.url ? { url: product.url, text: productLinkText(product.url) } : undefined,
  };
}

function shortCode(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}
