import type { Ingredient, Product, Recipe } from './content';
import { mergeFood } from './kitchenCheck';
import { enoughForAll, groupByStore, packsFor, shoppingItems, totalEuro } from './shoppingList';

function recipe(id: string, ingredients: Ingredient[]): Recipe {
  return {
    id,
    title: id,
    about: 'x',
    minutes: { total: 30, active: 10 },
    portions: 4,
    added: '2026-12-20',
    kitchenware: [],
    ingredients,
    steps: [{ title: 'Cook', how: [{ text: 'Cook' }] }],
  };
}

function product(
  id: string,
  aisle: string,
  amount: number,
  unit: Product['pack']['unit'],
  eur: number,
): Product {
  return {
    id,
    store: 'mercadona',
    aisle,
    name: id,
    label: id,
    pack: { amount, unit },
    price: { eur, per: 'pack' },
    checked: '2026-12-20',
  };
}

const prawns = product('prawns', 'frozen', 360, 'g', 4.9);
const oil = product('oil', 'oil-sauces', 1000, 'ml', 4.45);
const lemons = product('lemons', 'fruit-veg', 1000, 'g', 1.9);
const products = new Map([prawns, oil, lemons].map((p) => [p.id, p]));

const gambas = recipe('gambas', [
  { product: 'prawns', amount: 360, unit: 'g' },
  { product: 'oil', amount: 6, unit: 'tbsp' },
  { product: 'lemons', amount: 1, unit: 'piece' },
]);
const pesto = recipe('pesto', [
  { product: 'prawns', amount: 360, unit: 'g' },
  { product: 'oil', amount: 2, unit: 'tbsp' },
  { name: 'Salt', amount: 1, unit: 'pinch' },
]);
const food = mergeFood([gambas, pesto], products);

/** The list must say how many packs to grab, rounding up, never zero. */
describe('packsFor', () => {
  const item = (name: string) => shoppingItems(food).find((i) => i.name === name);

  it.each([
    ['prawns', 2],
    ['oil', 1],
    ['lemons', 1],
  ])('%s → %d packs', (name, packs) => {
    expect(item(name)?.packs).toBe(packs);
  });

  it('rounds up a part of a pack', () => {
    expect(
      packsFor(
        [{ recipe: gambas, ingredient: { product: 'prawns', amount: 400, unit: 'g' } }],
        prawns,
      ),
    ).toBe(2);
  });
});

/** A recipe tab shows only that recipe's items, with packs for that recipe alone. */
describe('shoppingItems for one recipe', () => {
  it('keeps only its items and recounts packs', () => {
    const items = shoppingItems(food, gambas);
    expect(items.map((i) => [i.name, i.packs])).toEqual([
      ['prawns', 1],
      ['oil', 1],
      ['lemons', 1],
    ]);
  });
});

/** In the shop the list follows store, then aisle in walking order; loose items go last. */
describe('groupByStore', () => {
  it('orders aisles by walking order and puts items without a product last', () => {
    const groups = groupByStore(shoppingItems(food));
    expect(groups.map((g) => [g.store, g.aisles.map((a) => a.aisle)])).toEqual([
      ['mercadona', ['fruit-veg', 'oil-sauces', 'frozen']],
      [undefined, ['other']],
    ]);
  });

  it('adds up the price of the packs to grab', () => {
    expect(totalEuro(shoppingItems(food))).toBeCloseTo(2 * 4.9 + 4.45 + 1.9);
  });
});

/** Risk: shopping for one recipe hides food another recipe still needs. */
describe('enoughForAll', () => {
  const products = new Map([
    ['prawns', product('prawns', 'frozen', 400, 'g', 8)],
    ['oil', product('oil', 'oil', 1000, 'ml', 5)],
    ['rice', product('rice', 'dry', 1000, 'g', 1)],
  ]);
  const use = (id: string, amount: number, unit: 'g' | 'ml') => ({ product: id, amount, unit });
  const gambas = recipe('gambas', [use('prawns', 400, 'g'), use('oil', 60, 'ml')]);
  const pesto = recipe('pesto', [use('prawns', 400, 'g'), use('oil', 15, 'ml')]);
  const other = recipe('other', [use('rice', 300, 'g')]);

  it('keeps the oil, but the second pack of prawns must still be bought', () => {
    expect([...enoughForAll([gambas], [pesto, other], products, new Set())]).toEqual([
      'product:oil',
    ]);
  });

  it('keeps what is at home already', () => {
    const have = new Set(['product:prawns']);
    expect(enoughForAll([gambas], [pesto], products, have).has('product:prawns')).toBe(true);
  });
});
