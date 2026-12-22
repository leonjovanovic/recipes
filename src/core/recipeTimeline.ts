import type { RecipeStage } from './week';

/** The three steps every recipe goes through, each with its own page. */
export type RecipeStep = 'check' | 'shop' | 'cook';

/** A stop on the timeline: done, the open page, or neither. `word` is the small line under its name. */
export type TimelineStop = {
  readonly state: 'done' | 'now' | 'later';
  readonly word: string;
  /** False when this recipe isn't that far yet. */
  readonly open: boolean;
};

/** Kitchen check → Shop → Cook, for one recipe. */
export type Timeline = Readonly<Record<RecipeStep, TimelineStop>>;

/** The page that is open, and its progress, e.g. "3 of 12". */
export type OpenStep = { readonly step: RecipeStep; readonly word: string };

const REACHED: Readonly<Record<RecipeStage, number>> = { check: 0, shop: 1, ready: 2 };
const NOT_YET: TimelineStop = { state: 'later', word: 'Later', open: false };
const CHANGE: TimelineStop = { state: 'done', word: 'Change', open: true };

/** The timeline at the top of a recipe's pages: earlier steps can be changed, later ones wait. */
export function recipeTimeline(stage: RecipeStage, at: OpenStep, toBuy: number): Timeline {
  const reached = REACHED[stage];
  const stop = (step: RecipeStep, index: number, word: string): TimelineStop => {
    if (step === at.step) return { state: 'now', word: at.word, open: true };
    if (index > reached) return NOT_YET;
    return index < reached ? CHANGE : { state: 'later', word, open: true };
  };
  return {
    check: stop('check', 0, 'Now'),
    shop: stop('shop', 1, `${toBuy} to buy`),
    cook: stop('cook', 2, 'Ready'),
  };
}
