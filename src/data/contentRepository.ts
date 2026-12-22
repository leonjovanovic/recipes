import { eq, inArray } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import type { ContentKind, Product, Recipe } from '@/core/content';
import { recheckSaved } from '@/core/parseContent';
import type { ContentFileRef } from '@/core/syncPlan';

import { useDatabase, type DbExecutor } from './db';
import { contentFile } from './schema';

/** A checked content file ready to be saved. */
export type ContentRow = {
  readonly path: string;
  readonly sha: string;
  readonly kind: ContentKind;
  readonly data: Recipe | Product;
};

/** Paths and fingerprints of every saved content file. */
export function readContentRefs(db: DbExecutor): ContentFileRef[] {
  return db.select({ path: contentFile.path, sha: contentFile.sha }).from(contentFile).all();
}

/** Paths of the saved files of these recipes. */
export function readRecipePaths(db: DbExecutor, recipeIds: ReadonlySet<string>): string[] {
  if (recipeIds.size === 0) return [];
  return db
    .select({ path: contentFile.path, data: contentFile.data })
    .from(contentFile)
    .where(eq(contentFile.kind, 'recipe'))
    .all()
    .filter((row) => recipeIds.has((row.data as Recipe).id))
    .map((row) => row.path);
}

/** Saves new and changed files and removes the given paths, all at once. */
export function applyContentChanges(
  db: DbExecutor,
  rows: readonly ContentRow[],
  removePaths: readonly string[],
  syncedAt: string,
) {
  db.transaction((tx) => {
    for (const row of rows) {
      const values = { ...row, syncedAt };
      tx.insert(contentFile)
        .values(values)
        .onConflictDoUpdate({ target: contentFile.path, set: values })
        .run();
    }
    if (removePaths.length > 0) {
      tx.delete(contentFile)
        .where(inArray(contentFile.path, [...removePaths]))
        .run();
    }
  });
}

/** All saved recipes, A–Z, updating live when Sync changes them. */
export function useRecipes(): readonly Recipe[] {
  const db = useDatabase();
  const { data } = useLiveQuery(
    db.select({ data: contentFile.data }).from(contentFile).where(eq(contentFile.kind, 'recipe')),
  );
  return useMemo(
    () =>
      data
        .flatMap((row) => {
          const recipe = recheckSaved('recipe', row.data);
          return recipe ? [recipe] : [];
        })
        .sort((a, b) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0)),
    [data],
  );
}

/** All saved products, read once (for work outside a screen, like saving photos). */
export function readProducts(db: DbExecutor): Product[] {
  return db
    .select({ data: contentFile.data })
    .from(contentFile)
    .where(eq(contentFile.kind, 'product'))
    .all()
    .flatMap((row) => {
      const product = recheckSaved('product', row.data);
      return product ? [product] : [];
    });
}

/** All saved products by id, updating live. */
export function useProductsById(): ReadonlyMap<string, Product> {
  const db = useDatabase();
  const { data } = useLiveQuery(
    db.select({ data: contentFile.data }).from(contentFile).where(eq(contentFile.kind, 'product')),
  );
  return useMemo(
    () =>
      new Map(
        data.flatMap((row) => {
          const product = recheckSaved('product', row.data);
          return product ? [[product.id, product] as const] : [];
        }),
      ),
    [data],
  );
}
