import type { Ingredient, Product, Recipe } from './content';
import { allToolsAnswered, foodToBuy, mergeFood, mergeTools } from './kitchenCheck';

function recipe(id: string, tools: string[], ingredients: Ingredient[]): Recipe {
  return {
    id,
    title: id,
    about: 'x',
    minutes: { total: 30, active: 10 },
    portions: 4,
    added: '2026-12-20',
    kitchenware: tools.map((name, index) => ({ id: `t${index}`, name })),
    ingredients,
    steps: [{ title: 'Cook', how: [{ text: 'Cook' }] }],
  };
}

const butter: Product = {
  id: 'butter',
  store: 'mercadona',
  aisle: 'fridge',
  name: 'Butter',
  label: 'Mantequilla, 250 g',
  pack: { amount: 250, unit: 'g' },
  checked: '2026-12-20',
};
const products = new Map([[butter.id, butter]]);

const gambas = recipe(
  'gambas',
  ['Big pot', 'Colander'],
  [
    { product: 'butter', amount: 30, unit: 'g' },
    { name: 'Salt', amount: 1, unit: 'tbsp' },
    { name: 'Lemon', amount: 1, unit: 'piece' },
  ],
);
const hake = recipe(
  'hake',
  ['big pot ', 'Oven tray'],
  [
    { product: 'butter', amount: 40, unit: 'g', text: 'about 3 tbsp' },
    { name: 'salt', amount: 0.5, unit: 'tsp' },
  ],
);

/** The same pan in two recipes must be asked about once. */
describe('mergeTools', () => {
  it('merges kitchenware with the same name, keeping which recipes need it', () => {
    const tools = mergeTools([gambas, hake]);
    expect(tools.map((tool) => [tool.name, tool.recipes.map((r) => r.id)])).toEqual([
      ['Big pot', ['gambas', 'hake']],
      ['Colander', ['gambas']],
      ['Oven tray', ['hake']],
    ]);
  });

  it('step 1 is only done when every item has an answer', () => {
    const tools = mergeTools([gambas]);
    expect(allToolsAnswered(tools, new Map([[tools[0].key, 'ready']]))).toBe(false);
    expect(allToolsAnswered(tools, new Map(tools.map((t) => [t.key, 'wash'])))).toBe(true);
  });
});

/** Amounts from several recipes are added up, never mixed across units. */
describe('mergeFood', () => {
  const food = mergeFood([gambas, hake], products);
  const byName = (name: string) => food.find((item) => item.name === name);

  it('adds up the same product across recipes in the same unit', () => {
    expect(byName('Butter')?.amount).toBe('70 g');
    expect(byName('Butter')?.product).toBe(butter);
  });

  it('keeps different units side by side', () => {
    expect(byName('Salt')?.amount).toBe('1 tbsp + 0.5 tsp');
  });

  it("keeps a single recipe's own words", () => {
    expect(byName('Lemon')?.amount).toBe('1 piece');
    expect(mergeFood([hake], products)[0].amount).toBe('about 3 tbsp');
  });

  it('what is not ticked as "have it" is what to buy', () => {
    const have = new Set([byName('Salt')?.key ?? '']);
    expect(foodToBuy(food, have).map((item) => item.name)).toEqual(['Butter', 'Lemon']);
  });
});
