import type { AmountUnit, Ingredient, Product, Recipe } from './content';
import { amountText } from './library';

/** Start of every kitchenware key; ingredient keys start differently. */
export const TOOL_KEY_PREFIX = 'tool:';

/** Answer for a piece of kitchenware. "wash" becomes a before-you-start task in the cooking mode. */
export type ToolAnswer = 'ready' | 'wash' | 'missing';

/** Answer for something from the last shopping, asked again when a recipe is added: still there, or used up. */
export type BoughtAnswer = 'still' | 'used';

/** A piece of kitchenware needed by one or more picked recipes (same name = same item). */
export type ToolItem = {
  readonly key: string;
  readonly name: string;
  readonly recipes: readonly Recipe[];
};

/** An ingredient needed by one or more picked recipes, with the total amount. */
export type FoodItem = {
  readonly key: string;
  readonly name: string;
  readonly amount: string;
  readonly recipes: readonly Recipe[];
  readonly product?: Product;
  /** Each recipe's own amount, for per-recipe tags and pack counts. */
  readonly needs: readonly Need[];
};

/** How much of an ingredient one recipe uses. */
export type Need = { readonly recipe: Recipe; readonly ingredient: Ingredient };

/** Kitchenware of all picked recipes, merged by name, in recipe order. */
export function mergeTools(recipes: readonly Recipe[]): ToolItem[] {
  const byKey = new Map<string, { name: string; recipes: Recipe[] }>();
  for (const recipe of recipes) {
    for (const tool of recipe.kitchenware) {
      const key = `${TOOL_KEY_PREFIX}${normalize(tool.name)}`;
      const entry = byKey.get(key) ?? { name: tool.name, recipes: [] };
      if (!entry.recipes.includes(recipe)) entry.recipes.push(recipe);
      byKey.set(key, entry);
    }
  }
  return [...byKey].map(([key, entry]) => ({ key, ...entry }));
}

/** Ingredients of all picked recipes, merged by product (or by name), with amounts added up. */
export function mergeFood(
  recipes: readonly Recipe[],
  products: ReadonlyMap<string, Product>,
): FoodItem[] {
  const byKey = new Map<string, Need[]>();
  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const key = foodKey(ingredient);
      byKey.set(key, [...(byKey.get(key) ?? []), { recipe, ingredient }]);
    }
  }
  return [...byKey].map(([key, needs]) => {
    const productId = needs[0].ingredient.product;
    const product = productId ? products.get(productId) : undefined;
    return {
      key,
      name: product?.name ?? needs[0].ingredient.name ?? productId ?? '',
      amount: totalAmount(needs),
      recipes: unique(needs.map((need) => need.recipe)),
      product,
      needs,
    };
  });
}

/** True when every piece of kitchenware has an answer. */
export function allToolsAnswered(
  tools: readonly ToolItem[],
  answers: ReadonlyMap<string, ToolAnswer>,
): boolean {
  return tools.every((tool) => answers.has(tool.key));
}

/** Ingredients not ticked as "have it": the shopping list. */
export function foodToBuy(food: readonly FoodItem[], have: ReadonlySet<string>): FoodItem[] {
  return food.filter((item) => !have.has(item.key));
}

/** Total amount text: one recipe keeps its own words ("2 packs"); several are added up per unit. */
export function totalAmount(needs: readonly Need[]): string {
  if (needs.length === 1) return amountText(needs[0].ingredient);
  const sums = new Map<AmountUnit, number>();
  for (const { ingredient } of needs) {
    sums.set(ingredient.unit, (sums.get(ingredient.unit) ?? 0) + ingredient.amount);
  }
  return [...sums]
    .map(([unit, amount]) => amountText({ name: '', amount: roundAmount(amount), unit }))
    .join(' + ');
}

function foodKey(ingredient: Ingredient): string {
  return ingredient.product
    ? `product:${ingredient.product}`
    : `name:${normalize(ingredient.name ?? '')}`;
}

function roundAmount(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function normalize(text: string): string {
  return text.trim().toLowerCase();
}

function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}
