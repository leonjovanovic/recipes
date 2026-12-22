import { progressOf } from '@/core/library';
import { useProductsById, useRecipes } from '@/data/contentRepository';
import { addRecipePageNote, deleteNote, updateNote, useNotes } from '@/data/cookRepository';
import { backUpInBackground } from '@/data/cloudSyncService';
import { useDatabase } from '@/data/db';
import { useProgress } from '@/data/progressRepository';
import { useWeekPicks } from '@/data/useWeekPicks';

/** One recipe with its products, verdict and pick state; undefined while missing (e.g. removed on GitHub). */
export function useRecipePage(id: string) {
  const db = useDatabase();
  const recipe = useRecipes().find((item) => item.id === id);
  const products = useProductsById();
  const { verdict, pickedAt } = progressOf(useProgress(), id);
  const picked = pickedAt !== undefined;
  const picks = useWeekPicks();
  const changeNotes = (change: () => void) => {
    change();
    backUpInBackground(db);
  };
  return {
    recipe,
    products,
    notes: useNotes(id),
    verdict,
    picked,
    togglePick: () => {
      if (recipe) (picked ? picks.takeOut : picks.add)(recipe);
    },
    takeOutDialog: picks.dialog,
    addNote: (text: string) => changeNotes(() => addRecipePageNote(db, id, text)),
    updateNote: (noteId: number, text: string) => changeNotes(() => updateNote(db, noteId, text)),
    deleteNote: (noteId: number) => changeNotes(() => deleteNote(db, noteId)),
  };
}
