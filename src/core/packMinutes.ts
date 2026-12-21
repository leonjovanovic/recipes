import type { PackMinutes, Recipe, Step } from './content';

/** Minutes printed on packs, by product id, as Leon set them. */
export type PackMinutesById = Readonly<Record<string, number>>;

/** Lowest and highest minutes the stepper allows. */
export const PACK_MINUTES_RANGE = { min: 1, max: 30 } as const;

/** The minutes on the pack: what Leon set for this product, else the recipe's own timer plus `minus`. */
export function packMinutesOf(recipe: Recipe, pack: PackMinutes, saved: PackMinutesById): number {
  const own = saved[pack.product];
  if (own !== undefined) return own;
  return (targetOf(recipe, pack)?.minutes ?? 0) + pack.minus;
}

/** The timer's minutes for pack minutes: the pack's less `minus`, at least 1. */
export function timerMinutesFor(pack: PackMinutes, packMinutes: number): number {
  return Math.max(1, packMinutes - pack.minus);
}

/** The recipe with each "from the pack" timer set from what Leon entered. Unchanged when he set nothing. */
export function withPackMinutes(recipe: Recipe, saved: PackMinutesById): Recipe {
  const minutesById = new Map<string, number>();
  for (const step of recipe.steps) {
    const pack = step.packMinutes;
    const own = pack && saved[pack.product];
    if (pack && own !== undefined) minutesById.set(pack.step, timerMinutesFor(pack, own));
  }
  if (minutesById.size === 0) return recipe;
  return { ...recipe, steps: recipe.steps.map((step) => withMinutes(step, minutesById)) };
}

function withMinutes(step: Step, minutesById: ReadonlyMap<string, number>): Step {
  const minutes = step.id === undefined ? undefined : minutesById.get(step.id);
  return minutes === undefined ? step : { ...step, minutes };
}

function targetOf(recipe: Recipe, pack: PackMinutes): Step | undefined {
  return recipe.steps.find((step) => step.id === pack.step);
}
