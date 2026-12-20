import type { Product } from '@/core/content';

const STORE_NAMES: Readonly<Record<Product['store'], string>> = {
  mercadona: 'Mercadona',
  dia: 'Dia',
  'carrefour-express': 'Carrefour Express',
  bm: 'BM',
  bonarea: 'bonÀrea',
  'la-sirena': 'La Sirena',
};

const AISLE_NAMES: Readonly<Record<string, string>> = {
  'fruit-veg': 'Fruit and veg',
  bakery: 'Bakery',
  'meat-fish': 'Meat and fish',
  fridge: 'Fridge',
  dry: 'Rice, pasta, dry food',
  'tins-jars': 'Tins and jars',
  spices: 'Spices',
  'oil-sauces': 'Oil and sauces',
  frozen: 'Freezer',
  household: 'Household',
};

/** One line about a product: store, aisle, pack size and price. */
export function productFacts(product: Product): string {
  const pack =
    product.pack.unit === 'piece'
      ? `${product.pack.amount} piece`
      : `${product.pack.amount} ${product.pack.unit}`;
  const parts = [
    STORE_NAMES[product.store],
    AISLE_NAMES[product.aisle] ?? product.aisle,
    `1 pack = ${pack}`,
  ];
  if (product.price) parts.push(`${product.price.eur.toFixed(2).replace('.', ',')} €`);
  return parts.join(' · ');
}
