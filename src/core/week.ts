/** Where this week's recipes are in the loop: pick and check, shop, cook. */
export type WeekStage = 'picking' | 'shopping' | 'cooking';

/** The stage to show: with nothing picked it's always "picking". */
export function effectiveStage(stored: WeekStage | undefined, pickedCount: number): WeekStage {
  return pickedCount === 0 ? 'picking' : (stored ?? 'picking');
}
