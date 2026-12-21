import { progressOf } from '@/core/library';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { useNotes } from '@/data/cookRepository';
import { useDatabase } from '@/data/db';
import { setPicked, useProgress } from '@/data/progressRepository';

/** One recipe with its products, verdict and pick state; undefined while missing (e.g. removed on GitHub). */
export function useRecipePage(id: string) {
  const db = useDatabase();
  const recipe = useRecipes().find((item) => item.id === id);
  const products = useProductsById();
  const { verdict, pickedAt } = progressOf(useProgress(), id);
  const picked = pickedAt !== undefined;
  return {
    recipe,
    products,
    notes: useNotes(id),
    verdict,
    picked,
    togglePick: () => setPicked(db, id, !picked),
  };
}
