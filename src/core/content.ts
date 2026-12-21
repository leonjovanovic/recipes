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

/** When a step happens: the day before, in "Before you start", or while cooking (the default). */
export type StepPhase = 'ahead' | 'prep' | 'cook';

/** A step waits for another one: until it's done, or until it has `left` minutes to go. */
export type StepAfter = { readonly step: string; readonly left?: number };

/** One action inside a step. The action with `timer` shows the step's timer button. */
export type HowItem = { readonly text: string; readonly timer?: boolean };

/** One cooking step: a clear instruction as title, then numbered actions. Heat is the induction setting, 0 = off. */
/**
 * On a prep step: "set the minutes printed on the pack". They set `step`'s minutes (the pack's
 * minutes less `minus`), and are remembered per `product`.
 */
export type PackMinutes = {
  readonly step: string;
  readonly product: string;
  readonly minus: number;
};

export type Step = {
  readonly title: string;
  readonly how: readonly HowItem[];
  /** Needed when another step points to this one with `after`. */
  readonly id?: string;
  readonly phase?: StepPhase;
  readonly on?: string;
  readonly heat?: number;
  readonly minutes?: number;
  readonly timer?: boolean;
  /** The timer is a help, not a must: Leon can see when it's done (water bubbling, garlic golden). */
  readonly timerOptional?: boolean;
  /** Runs by itself once started (boiling, oven, rice cooker): its timer moves to the running cards. */
  readonly handsOff?: boolean;
  readonly after?: StepAfter;
  /** What to keep an eye on while a hands-off step runs. */
  readonly watch?: string;
  /** What has happened when the timer runs out, e.g. "The pasta is cooked". Shown in the timer alert. */
  readonly ready?: string;
  readonly why?: string;
  readonly packMinutes?: PackMinutes;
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
