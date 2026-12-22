import { and, desc, eq, isNotNull, isNull, like } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { Recipe } from '@/core/content';
import {
  stepsByPhase,
  timeLeft,
  timerBase,
  unstartedTimedPrep,
  type CookState,
  type StepState,
} from '@/core/cooking';
import type { RecipeNote, Verdict } from '@/core/library';

import { useDatabase, type DbExecutor } from './db';
import { setPicked, setVerdict } from './progressRepository';
import { cookStep, cookTick, recipeNote } from './schema';
import { resetWeekIfEmpty } from './weekRepository';

const MINUTE_MS = 60_000;

/** The cooking state of one recipe, updating live. */
export function useCookState(recipeId: string): CookState {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(cookStep).where(eq(cookStep.recipeId, recipeId)));
  return useMemo(
    () =>
      new Map(
        data.map((row) => [
          row.stepIndex,
          {
            startedAt: row.startedAt ?? undefined,
            timerAt: row.timerAt ?? undefined,
            pausedAt: row.pausedAt ?? undefined,
            doneAt: row.doneAt ?? undefined,
            addedMs: row.addedMs,
          },
        ]),
      ),
    [data],
  );
}

/** Starts a step's timer (or a waiting step anyway). */
export function startStep(db: DbExecutor, recipeId: string, index: number, now: number) {
  save(db, recipeId, index, { startedAt: now, pausedAt: undefined, doneAt: undefined });
}

/** Starts a step's optional timer (and the step itself, if it wasn't started yet). */
export function startTimer(
  db: DbExecutor,
  recipeId: string,
  index: number,
  own: StepState | undefined,
  now: number,
) {
  save(db, recipeId, index, { startedAt: own?.startedAt ?? now, timerAt: now });
}

/** Marks a step done. */
export function finishStep(
  db: DbExecutor,
  recipeId: string,
  index: number,
  own: StepState | undefined,
  now: number,
) {
  save(db, recipeId, index, {
    startedAt: own?.startedAt ?? now,
    timerAt: own?.timerAt,
    doneAt: now,
    addedMs: own?.addedMs,
  });
}

/** Marks a timed "Before you start" step done without its timer ever running (Undo makes it "not started" again). */
export function skipTimedStep(db: DbExecutor, recipeId: string, index: number, now: number) {
  save(db, recipeId, index, { doneAt: now });
}

/** Takes back "done": a hands-off timer runs again, any other step goes back to not started. */
export function undoStep(
  db: DbExecutor,
  recipe: Recipe,
  index: number,
  own: StepState | undefined,
) {
  if (recipe.steps[index].handsOff && own?.startedAt !== undefined) {
    save(db, recipe.id, index, {
      startedAt: own.startedAt,
      timerAt: own.timerAt,
      addedMs: own.addedMs,
    });
  } else {
    db.delete(cookStep)
      .where(and(eq(cookStep.recipeId, recipe.id), eq(cookStep.stepIndex, index)))
      .run();
  }
}

/** Pauses a running timer, or carries it on from where it stopped. */
export function togglePause(
  db: DbExecutor,
  recipe: Recipe,
  index: number,
  own: StepState,
  now: number,
) {
  if (timerBase(recipe.steps[index], own) === undefined) return;
  if (own.pausedAt === undefined) {
    save(db, recipe.id, index, { ...own, pausedAt: now });
  } else {
    save(db, recipe.id, index, {
      ...shiftTimer(recipe.steps[index], own, now - own.pausedAt),
      pausedAt: undefined,
    });
  }
}

/** One more minute on a timer; when it has run out, one minute from now. Kept apart from the start time, so the draining bar stays right. */
export function addMinute(
  db: DbExecutor,
  recipe: Recipe,
  index: number,
  own: StepState,
  now: number,
) {
  const left = timeLeft(recipe.steps[index], own, now);
  if (left === undefined) return;
  const over = Math.max(0, -left);
  save(db, recipe.id, index, { ...own, addedMs: (own.addedMs ?? 0) + over + MINUTE_MS });
}

/** One minute less on a timer; does nothing when a minute or less is left. */
export function removeMinute(
  db: DbExecutor,
  recipe: Recipe,
  index: number,
  own: StepState,
  now: number,
) {
  const left = timeLeft(recipe.steps[index], own, now);
  if (left === undefined || left <= MINUTE_MS) return;
  save(db, recipe.id, index, { ...own, addedMs: (own.addedMs ?? 0) - MINUTE_MS });
}

function shiftTimer(step: Recipe['steps'][number], own: StepState, ms: number): StepState {
  if (step.timerOptional && own.timerAt !== undefined) return { ...own, timerAt: own.timerAt + ms };
  return { ...own, startedAt: (own.startedAt ?? 0) + ms };
}

/** Jumps to a step: every earlier step not done yet (also timed prep steps never started) counts as done; running timers keep running. */
export function jumpTo(
  db: DbExecutor,
  recipe: Recipe,
  target: number,
  state: CookState,
  now: number,
) {
  db.transaction((tx) => {
    for (const index of [...unstartedTimedPrep(recipe, state), ...stepsByPhase(recipe).cook]) {
      if (index >= target) continue;
      const own = state.get(index);
      if (own?.doneAt !== undefined) continue;
      if (recipe.steps[index].handsOff && own?.startedAt !== undefined) continue;
      finishStep(tx, recipe.id, index, own, now);
    }
  });
}

/** "Before you start" ticks of a recipe that aren't steps, updating live. */
export function useCookTicks(recipeId: string): ReadonlySet<string> {
  const db = useDatabase();
  const { data } = useLiveQuery(
    db
      .select()
      .from(cookTick)
      .where(like(cookTick.key, `${recipeId}|%`)),
  );
  return useMemo(
    () => new Set(data.map((row) => row.key.slice(recipeId.length + 1))),
    [data, recipeId],
  );
}

/** Ticks or unticks a "Before you start" item that isn't a step. */
export function setCookTick(db: DbExecutor, recipeId: string, key: string, on: boolean) {
  const full = `${recipeId}|${key}`;
  if (on) db.insert(cookTick).values({ key: full }).onConflictDoNothing().run();
  else db.delete(cookTick).where(eq(cookTick.key, full)).run();
}

/**
 * Ends cooking a recipe: saves the verdict (and the note, if any), takes it out of this week and
 * forgets its cooking progress. When it was the last one, the week starts over.
 */
export function finishRecipe(db: DbExecutor, recipeId: string, verdict: Verdict, note: string) {
  db.transaction((tx) => {
    setVerdict(tx, recipeId, verdict);
    addNote(tx, recipeId, verdict, note);
    clearCooking(tx, recipeId);
    resetWeekIfEmpty(tx);
  });
}

/**
 * Stops cooking halfway. "Keep" leaves the recipe in this week; "not again" archives it (with the
 * note, if any). Either way its steps and timers are forgotten.
 */
export function stopCooking(db: DbExecutor, recipeId: string, notAgain: boolean, note: string) {
  db.transaction((tx) => {
    clearCooking(tx, recipeId);
    if (notAgain) {
      setVerdict(tx, recipeId, 'not-again');
      addNote(tx, recipeId, 'stopped', note);
      resetWeekIfEmpty(tx);
    }
  });
}

/** The recipe being cooked right now (started, not finished or stopped), updating live. */
export function useCookingRecipeId(): string | undefined {
  const db = useDatabase();
  const { data } = useLiveQuery(
    db
      .select()
      .from(cookTick)
      .where(like(cookTick.key, `%|${STARTED_TICK}`)),
  );
  return data[0]?.key.slice(0, -STARTED_TICK.length - 1);
}

/** Recipes being cooked (started, or with a timer running from "Before you start"), read once. */
export function readBusyRecipeIds(db: DbExecutor): ReadonlySet<string> {
  const started = db
    .select()
    .from(cookTick)
    .where(like(cookTick.key, `%|${STARTED_TICK}`))
    .all()
    .map((row) => row.key.slice(0, -STARTED_TICK.length - 1));
  const running = db
    .select()
    .from(cookStep)
    .where(and(isNotNull(cookStep.startedAt), isNull(cookStep.doneAt)))
    .all()
    .map((row) => row.recipeId);
  return new Set([...started, ...running]);
}

/** Takes a recipe out of this week and forgets its cooking steps, ticks and timers. */
export function takeOutOfWeek(db: DbExecutor, recipeId: string) {
  db.transaction((tx) => {
    setPicked(tx, recipeId, false);
    clearCooking(tx, recipeId);
  });
}

/** Leon's notes on a recipe, newest first, updating live. */
export function useNotes(recipeId: string): RecipeNote[] {
  const db = useDatabase();
  const { data } = useLiveQuery(
    db
      .select()
      .from(recipeNote)
      .where(eq(recipeNote.recipeId, recipeId))
      .orderBy(desc(recipeNote.createdAt)),
  );
  return data;
}

/** The newest note of every recipe that has one, updating live. */
export function useLatestNotes(): ReadonlyMap<string, string> {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(recipeNote).orderBy(recipeNote.createdAt));
  return useMemo(() => new Map(data.map((note) => [note.recipeId, note.text])), [data]);
}

/** Tick key that marks "Start cooking" was pressed. */
export const STARTED_TICK = 'started';

/** The cook tick set by "Done cooking": the recipe moves on to "How was it?". */
export const FINISHED_TICK = 'finished';

/** Adds a note written on the recipe page (not tied to cooking). Empty text adds nothing. */
export function addRecipePageNote(db: DbExecutor, recipeId: string, text: string) {
  addNote(db, recipeId, 'note', text);
}

/** Changes a note's text; empty text deletes the note. */
export function updateNote(db: DbExecutor, id: number, text: string) {
  const trimmed = text.trim();
  if (trimmed === '') deleteNote(db, id);
  else db.update(recipeNote).set({ text: trimmed }).where(eq(recipeNote.id, id)).run();
}

/** Deletes one note. */
export function deleteNote(db: DbExecutor, id: number) {
  db.delete(recipeNote).where(eq(recipeNote.id, id)).run();
}

function addNote(db: DbExecutor, recipeId: string, kind: RecipeNote['kind'], note: string) {
  const text = note.trim();
  if (text === '') return;
  db.insert(recipeNote).values({ recipeId, kind, text, createdAt: new Date().toISOString() }).run();
}

/** Forgets a recipe's cooking steps and ticks (also when Sync brings a changed version of it). */
export function clearCooking(db: DbExecutor, recipeId: string) {
  db.delete(cookStep).where(eq(cookStep.recipeId, recipeId)).run();
  db.delete(cookTick)
    .where(like(cookTick.key, `${recipeId}|%`))
    .run();
}

function save(db: DbExecutor, recipeId: string, stepIndex: number, own: StepState) {
  const values = {
    recipeId,
    stepIndex,
    startedAt: own.startedAt ?? null,
    timerAt: own.timerAt ?? null,
    pausedAt: own.pausedAt ?? null,
    doneAt: own.doneAt ?? null,
    addedMs: own.addedMs ?? 0,
  };
  db.insert(cookStep)
    .values(values)
    .onConflictDoUpdate({ target: [cookStep.recipeId, cookStep.stepIndex], set: values })
    .run();
}

/** Forgets a step completely (an unticked prep timer). */
export function resetStep(db: DbExecutor, recipeId: string, index: number) {
  db.delete(cookStep)
    .where(and(eq(cookStep.recipeId, recipeId), eq(cookStep.stepIndex, index)))
    .run();
}
