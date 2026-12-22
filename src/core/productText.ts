import type { PackUnit, Product, StoreId } from './content';

/** Store names as shown in the app. */
export const STORE_NAMES: Readonly<Record<StoreId, string>> = {
  mercadona: 'Mercadona',
  dia: 'Dia',
  'carrefour-express': 'Carrefour Express',
  bm: 'BM',
  bonarea: 'bonÀrea',
  'la-sirena': 'La Sirena',
};

/** Store order on the shopping list. */
export const STORE_ORDER: readonly StoreId[] = Object.keys(STORE_NAMES) as StoreId[];

/** Aisles in walking order, with their names. */
export const AISLES: readonly { readonly id: string; readonly name: string }[] = [
  { id: 'fruit-veg', name: 'Fruit and veg' },
  { id: 'bakery', name: 'Bakery' },
  { id: 'meat-fish', name: 'Meat and fish' },
  { id: 'fridge', name: 'Fridge' },
  { id: 'dry', name: 'Rice, pasta, dry food' },
  { id: 'tins-jars', name: 'Tins and jars' },
  { id: 'spices', name: 'Spices' },
  { id: 'oil-sauces', name: 'Oil and sauces' },
  { id: 'frozen', name: 'Freezer' },
  { id: 'household', name: 'Household' },
];

/** Name of an aisle id; unknown ids are shown as they are. */
export function aisleName(id: string): string {
  return AISLES.find((aisle) => aisle.id === id)?.name ?? id;
}

/** Size of one pack: "360 g", "1 kg", "1 l", "1 piece". */
export function packSizeText(amount: number, unit: PackUnit): string {
  if (unit === 'piece') return amount === 1 ? '1 piece' : `${amount} pieces`;
  if (amount >= 1000 && amount % 1000 === 0) return `${amount / 1000} ${unit === 'g' ? 'kg' : 'l'}`;
  return `${amount} ${unit}`;
}

/** Price in Spanish style: "4,90 €". */
export function euroText(eur: number): string {
  return `${eur.toFixed(2).replace('.', ',')} €`;
}

/** One line about a product: store, aisle, pack size and price. */
export function productFacts(product: Product): string {
  const parts = [
    STORE_NAMES[product.store],
    aisleName(product.aisle),
    `1 pack = ${packSizeText(product.pack.amount, product.pack.unit)}`,
  ];
  if (product.price) parts.push(euroText(product.price.eur));
  return parts.join(' · ');
}

/** Text of the button that opens a product's page: names Findit when the link goes there. */
export function productLinkText(url: string): string {
  return url.includes('finditapp.es') ? 'See product on Findit ↗' : 'See product ↗';
}

/** The label without its size at the end, for rows that already show the size: "Limones, 1 kg" → "Limones". */
export function labelWithoutSize(label: string): string {
  return label.replace(/,\s*\d+([.,]\d+)?\s*(g|kg|ml|cl|l)$/i, '');
}
