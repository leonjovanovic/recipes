import type { Product, Recipe, StoreId } from './content';
import { mergeFood, type FoodItem, type Need } from './kitchenCheck';
import { amountText } from './library';
import { AISLES, STORE_ORDER } from './productText';

/** One line on the shopping list: what to grab and how much each recipe uses. */
export type ShoppingItem = {
  readonly key: string;
  readonly name: string;
  readonly product?: Product;
  readonly packs: number;
  readonly needs: readonly Need[];
};

/** Items of one aisle. */
export type AisleGroup = { readonly aisle: string; readonly items: readonly ShoppingItem[] };

/** Items of one store, by aisle. `store` is undefined for things without a product. */
export type StoreGroup = { readonly store?: StoreId; readonly aisles: readonly AisleGroup[] };

/** Shopping list items, for all picked recipes or only one of them. */
export function shoppingItems(toBuy: readonly FoodItem[], onlyRecipe?: Recipe): ShoppingItem[] {
  return toBuy.flatMap((item) => {
    const needs = onlyRecipe ? item.needs.filter((need) => need.recipe === onlyRecipe) : item.needs;
    if (needs.length === 0) return [];
    return [
      {
        key: item.key,
        name: item.name,
        product: item.product,
        needs,
        packs: packsFor(needs, item.product),
      },
    ];
  });
}

/** Packs to grab: the needs in the pack's unit, rounded up; 1 when units don't match (e.g. tbsp of oil). */
export function packsFor(needs: readonly Need[], product?: Product): number {
  if (!product) return 0;
  const unit = product.pack.unit;
  const total = needs
    .filter((need) => need.ingredient.unit === unit)
    .reduce((sum, need) => sum + need.ingredient.amount, 0);
  return Math.max(1, Math.ceil(total / product.pack.amount - 1e-9));
}

/**
 * When `done` recipes are bought but `waiting` ones are still on the list: the shared things the
 * waiting ones have now too, because they were at home already or the packs are enough for all.
 * Anything else that's shared (the prawns of one recipe) must be bought again for the others.
 */
export function enoughForAll(
  done: readonly Recipe[],
  waiting: readonly Recipe[],
  products: ReadonlyMap<string, Product>,
  have: ReadonlySet<string>,
): ReadonlySet<string> {
  const shared = mergeFood([...done, ...waiting], products).filter(
    ({ recipes }) =>
      recipes.some((r) => done.includes(r)) && recipes.some((r) => waiting.includes(r)),
  );
  const enough = shared.filter(({ key, needs, product }) => {
    const own = needs.filter((need) => done.includes(need.recipe));
    return have.has(key) || packsFor(needs, product) <= packsFor(own, product);
  });
  return new Set(enough.map((item) => item.key));
}

/** Groups items by store (fixed order), then aisle (walking order); items without a product go last. */
export function groupByStore(items: readonly ShoppingItem[]): StoreGroup[] {
  const stores: (StoreId | undefined)[] = [...STORE_ORDER, undefined];
  return stores.flatMap((store) => {
    const inStore = items.filter((item) => item.product?.store === store);
    if (inStore.length === 0) return [];
    return [{ store, aisles: groupByAisle(inStore) }];
  });
}

/** What the picked items cost, from prices per pack. Items without a pack price are left out. */
export function totalEuro(items: readonly ShoppingItem[]): number {
  return items.reduce((sum, item) => {
    const price = item.product?.price;
    return price?.per === 'pack' ? sum + price.eur * item.packs : sum;
  }, 0);
}

/** "Gambas 1 tbsp" style tags: how much each recipe uses. */
export function needTags(item: ShoppingItem): { recipe: Recipe; amount: string }[] {
  return item.needs.map((need) => ({ recipe: need.recipe, amount: amountText(need.ingredient) }));
}

function groupByAisle(items: readonly ShoppingItem[]): AisleGroup[] {
  const known = AISLES.map((aisle) => aisle.id);
  const aisleOf = (item: ShoppingItem) => item.product?.aisle ?? 'other';
  const order = [...known, ...new Set(items.map(aisleOf).filter((id) => !known.includes(id)))];
  return order.flatMap((aisle) => {
    const inAisle = items.filter((item) => aisleOf(item) === aisle);
    return inAisle.length === 0 ? [] : [{ aisle, items: inAisle }];
  });
}
