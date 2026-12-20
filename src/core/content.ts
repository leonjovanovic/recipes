/** Content format version this app reads (see docs/03-content-spec.md). */
export const CONTENT_FORMAT = 1;

/** Supermarkets a product can come from. */
export type StoreId = 'mercadona' | 'dia' | 'carrefour-express' | 'bm' | 'bonarea' | 'la-sirena';

/** Units for a pack size. */
export type PackUnit = 'g' | 'ml' | 'piece';

/** Units for an amount a recipe uses. */
export type AmountUnit = PackUnit | 'tbsp' | 'tsp' | 'pinch';

/** One store product, saved once and reused by recipes. */
export type Product = {
  readonly id: string;
  readonly store: StoreId;
  readonly aisle: string;
  readonly name: string;
  readonly label: string;
  readonly pack: { readonly amount: number; readonly unit: PackUnit };
  readonly price?: { readonly eur: number; readonly per: 'pack' | 'kg' | 'piece' };
  readonly url?: string;
  readonly photo?: string;
  readonly note?: string;
  readonly checked: string;
};

/** Something to have ready and clean before cooking. */
export type Kitchenware = { readonly id: string; readonly name: string };

/** An ingredient: a product, or just a name for things like salt and water. */
export type Ingredient = {
  readonly product?: string;
  readonly name?: string;
  readonly amount: number;
  readonly unit: AmountUnit;
  readonly text?: string;
};

/** One cooking step. Heat is the induction setting, 0 = off. */
export type Step = {
  readonly text: string;
  readonly on?: string;
  readonly heat?: number;
  readonly minutes?: number;
  readonly timer?: boolean;
  readonly why?: string;
};

/** A recipe as written by the recipe skill. */
export type Recipe = {
  readonly id: string;
  readonly title: string;
  readonly about: string;
  readonly source?: {
    readonly name: string;
    readonly url?: string;
    readonly rating?: number;
    readonly votes?: number;
  };
  readonly minutes: { readonly total: number; readonly active: number };
  readonly portions: number;
  readonly keeps?: string;
  readonly added: string;
  readonly kitchenware: readonly Kitchenware[];
  readonly ingredients: readonly Ingredient[];
  readonly steps: readonly Step[];
};

/** The two kinds of content file. */
export type ContentKind = 'recipe' | 'product';
