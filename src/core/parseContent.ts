import {
  CONTENT_FORMAT,
  type AmountUnit,
  type ContentKind,
  type HowItem,
  type Ingredient,
  type Kitchenware,
  type PackMinutes,
  type PackUnit,
  type Product,
  type Recipe,
  type Step,
  type StepAfter,
  type StepPhase,
  type StoreId,
} from './content';

type Fields = Readonly<Record<string, unknown>>;

const STORES: readonly StoreId[] = [
  'mercadona',
  'dia',
  'carrefour-express',
  'bm',
  'bonarea',
  'la-sirena',
];
const PACK_UNITS: readonly PackUnit[] = ['g', 'ml', 'piece'];
const AMOUNT_UNITS: readonly AmountUnit[] = [...PACK_UNITS, 'tbsp', 'tsp', 'pinch'];
const PRICE_PER = ['pack', 'kg', 'piece'] as const;
const PHASES: readonly StepPhase[] = ['ahead', 'prep', 'cook'];

/**
 * Version of the checks below. Raise it whenever a check changes: the next Sync then downloads
 * and checks every file again, so nothing saved under older rules reaches the screens.
 */
export const CONTENT_CHECK_VERSION = 5;

/** Thrown when a content file doesn't match the content format. */
export class ContentError extends Error {}

/** Checks a product file and returns it typed. Throws ContentError when it doesn't match the format. */
export function parseProduct(json: unknown): Product {
  const f = fileFields(json);
  const pack = fields(f.pack, 'pack');
  const price = f.price === undefined ? undefined : fields(f.price, 'price');
  return {
    id: str(f.id, 'id'),
    store: oneOf(f.store, STORES, 'store'),
    aisle: str(f.aisle, 'aisle'),
    name: str(f.name, 'name'),
    label: str(f.label, 'label'),
    pack: {
      amount: num(pack.amount, 'pack.amount'),
      unit: oneOf(pack.unit, PACK_UNITS, 'pack.unit'),
    },
    price: price && {
      eur: num(price.eur, 'price.eur'),
      per: oneOf(price.per, PRICE_PER, 'price.per'),
    },
    url: optStr(f.url, 'url'),
    photo: optStr(f.photo, 'photo'),
    note: optStr(f.note, 'note'),
    checked: str(f.checked, 'checked'),
  };
}

/** Checks a recipe file and returns it typed. Throws ContentError when it doesn't match the format. */
export function parseRecipe(json: unknown): Recipe {
  const f = fileFields(json);
  const minutes = fields(f.minutes, 'minutes');
  const recipe: Recipe = {
    id: str(f.id, 'id'),
    title: str(f.title, 'title'),
    about: str(f.about, 'about'),
    source: f.source === undefined ? undefined : parseSource(fields(f.source, 'source')),
    minutes: {
      total: num(minutes.total, 'minutes.total'),
      active: num(minutes.active, 'minutes.active'),
    },
    portions: num(f.portions, 'portions'),
    keeps: optStr(f.keeps, 'keeps'),
    added: str(f.added, 'added'),
    kitchenware: list(f.kitchenware, 'kitchenware').map(parseKitchenware),
    ingredients: list(f.ingredients, 'ingredients').map(parseIngredient),
    steps: list(f.steps, 'steps').map(parseStep),
  };
  checkStepTools(recipe);
  checkStepLinks(recipe.steps);
  checkPackMinutes(recipe);
  return recipe;
}

/** Parses a file of either kind. */
export function parseContentFile(kind: ContentKind, json: unknown): Recipe | Product {
  return kind === 'recipe' ? parseRecipe(json) : parseProduct(json);
}

function parseSource(f: Fields): Recipe['source'] {
  return {
    name: str(f.name, 'source.name'),
    url: optStr(f.url, 'source.url'),
    rating: optNum(f.rating, 'source.rating'),
    votes: optNum(f.votes, 'source.votes'),
  };
}

function parseKitchenware(value: unknown): Kitchenware {
  const f = fields(value, 'kitchenware item');
  return { id: str(f.id, 'kitchenware.id'), name: str(f.name, 'kitchenware.name') };
}

function parseIngredient(value: unknown): Ingredient {
  const f = fields(value, 'ingredient');
  const ingredient: Ingredient = {
    product: optStr(f.product, 'ingredient.product'),
    name: optStr(f.name, 'ingredient.name'),
    amount: num(f.amount, 'ingredient.amount'),
    unit: oneOf(f.unit, AMOUNT_UNITS, 'ingredient.unit'),
    text: optStr(f.text, 'ingredient.text'),
  };
  if (!ingredient.product && !ingredient.name) {
    throw new ContentError('an ingredient needs a product or a name');
  }
  return ingredient;
}

function parseStep(value: unknown): Step {
  const f = fields(value, 'step');
  const step: Step = {
    title: str(f.title, 'step.title'),
    how: list(f.how, 'step.how').map(parseHowItem),
    id: optStr(f.id, 'step.id'),
    phase: f.phase === undefined ? undefined : oneOf(f.phase, PHASES, 'step.phase'),
    on: optStr(f.on, 'step.on'),
    heat: optNum(f.heat, 'step.heat'),
    minutes: optNum(f.minutes, 'step.minutes'),
    timer: optBool(f.timer, 'step.timer'),
    timerOptional: optBool(f.timerOptional, 'step.timerOptional'),
    handsOff: optBool(f.handsOff, 'step.handsOff'),
    after: f.after === undefined ? undefined : parseAfter(fields(f.after, 'step.after')),
    watch: optStr(f.watch, 'step.watch'),
    ready: optStr(f.ready, 'step.ready'),
    why: optStr(f.why, 'step.why'),
    packMinutes:
      f.packMinutes === undefined
        ? undefined
        : parsePackMinutes(fields(f.packMinutes, 'step.packMinutes')),
  };
  if (step.how.length === 0)
    throw new ContentError(`step "${step.title}" needs at least one action`);
  if (step.handsOff && step.minutes === undefined) {
    throw new ContentError(`hands-off step "${step.title}" needs minutes`);
  }
  const timerItems = step.how.filter((item) => item.timer).length;
  if (timerItems !== (step.timer ? 1 : 0)) {
    throw new ContentError(
      `step "${step.title}" with a timer needs exactly one action with "timer"`,
    );
  }
  if (step.timerOptional && !step.timer) {
    throw new ContentError(`step "${step.title}" has an optional timer but no timer`);
  }
  if (step.ready && !step.timer) {
    throw new ContentError(`step "${step.title}" has a "ready" line but no timer`);
  }
  if (step.timer && step.minutes === undefined) {
    throw new ContentError(`step "${step.title}" has a timer but no minutes`);
  }
  return step;
}

function parseHowItem(value: unknown): HowItem {
  if (typeof value === 'string') return { text: str(value, 'step.how') };
  const f = fields(value, 'step.how item');
  return { text: str(f.text, 'step.how.text'), timer: optBool(f.timer, 'step.how.timer') };
}

function parsePackMinutes(f: Fields): PackMinutes {
  return {
    step: str(f.step, 'step.packMinutes.step'),
    product: str(f.product, 'step.packMinutes.product'),
    minus: num(f.minus, 'step.packMinutes.minus'),
  };
}

function checkPackMinutes(recipe: Recipe) {
  const products = new Set(recipe.ingredients.map((item) => item.product));
  for (const step of recipe.steps) {
    const pack = step.packMinutes;
    if (!pack) continue;
    const target = recipe.steps.find((other) => other.id === pack.step);
    if (!target?.timer)
      throw new ContentError(
        `pack minutes point to "${pack.step}", which isn't a step with a timer`,
      );
    if (!products.has(pack.product))
      throw new ContentError(`pack minutes use "${pack.product}", which isn't an ingredient`);
  }
}

function parseAfter(f: Fields): StepAfter {
  return { step: str(f.step, 'step.after.step'), left: optNum(f.left, 'step.after.left') };
}

function checkStepLinks(steps: readonly Step[]) {
  const seen = new Map<string, Step>();
  for (const step of steps) {
    if (step.after) {
      const target = seen.get(step.after.step);
      if (!target)
        throw new ContentError(`step waits for "${step.after.step}", which isn't an earlier step`);
      if (step.after.left !== undefined && step.after.left > (target.minutes ?? 0)) {
        throw new ContentError(
          `step waits for ${step.after.left} min left of "${step.after.step}", which is shorter`,
        );
      }
    }
    if (step.id) {
      if (seen.has(step.id)) throw new ContentError(`two steps have the id "${step.id}"`);
      seen.set(step.id, step);
    }
  }
}

function checkStepTools(recipe: Recipe) {
  const tools = new Set(recipe.kitchenware.map((item) => item.id));
  const unknown = recipe.steps.find((step) => step.on !== undefined && !tools.has(step.on));
  if (unknown) throw new ContentError(`step uses "${unknown.on}", which is not in kitchenware`);
}

function fileFields(json: unknown): Fields {
  const f = fields(json, 'file');
  if (f.format !== CONTENT_FORMAT) throw new ContentError(`unknown format ${String(f.format)}`);
  return f;
}

function fields(value: unknown, name: string): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ContentError(`${name} must be an object`);
  }
  return value as Fields;
}

function list(value: unknown, name: string): readonly unknown[] {
  if (!Array.isArray(value)) throw new ContentError(`${name} must be a list`);
  return value;
}

function str(value: unknown, name: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ContentError(`${name} must be text`);
  }
  return value;
}

function optStr(value: unknown, name: string): string | undefined {
  return value === undefined ? undefined : str(value, name);
}

function optBool(value: unknown, name: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') throw new ContentError(`${name} must be true or false`);
  return value;
}

function num(value: unknown, name: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ContentError(`${name} must be a number`);
  }
  return value;
}

function optNum(value: unknown, name: string): number | undefined {
  return value === undefined ? undefined : num(value, name);
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], name: string): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new ContentError(`${name} must be one of: ${allowed.join(', ')}`);
  }
  return value as T;
}

/** Checks content saved on the phone again; undefined when it no longer passes (saved under older rules). */
export function recheckSaved<Kind extends ContentKind>(
  kind: Kind,
  data: unknown,
): (Kind extends 'recipe' ? Recipe : Product) | undefined {
  try {
    return parseContentFile(kind, {
      format: CONTENT_FORMAT,
      ...(data as object),
    }) as Kind extends 'recipe' ? Recipe : Product;
  } catch (error) {
    if (error instanceof ContentError) return undefined;
    throw error;
  }
}
