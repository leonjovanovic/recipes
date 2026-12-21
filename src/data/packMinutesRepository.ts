import type { Recipe } from '@/core/content';
import { withPackMinutes, type PackMinutesById } from '@/core/packMinutes';

import { useRecipes } from './contentRepository';
import type { DbExecutor } from './db';
import { readSetting, useSetting, writeSetting } from './settingsRepository';

const NONE: PackMinutesById = {};

/** The minutes Leon set from packs, by product id, updating live. */
export function usePackMinutes(): PackMinutesById {
  return useSetting('packMinutes') ?? NONE;
}

/** Remembers the minutes printed on a product's pack. */
export function setPackMinutes(db: DbExecutor, product: string, minutes: number) {
  const saved = readSetting(db, 'packMinutes') ?? NONE;
  writeSetting(db, 'packMinutes', { ...saved, [product]: minutes });
}

/** A recipe as cooking mode uses it: with the timers Leon set from packs. */
export function useCookRecipe(id: string): Recipe | undefined {
  const recipe = useRecipes().find((item) => item.id === id);
  const saved = usePackMinutes();
  return recipe && withPackMinutes(recipe, saved);
}
