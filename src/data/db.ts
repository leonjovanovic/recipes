import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import type { BaseSQLiteDatabase, SQLiteTable } from 'drizzle-orm/sqlite-core';
import { useSQLiteContext, type SQLiteRunResult } from 'expo-sqlite';
import { useMemo } from 'react';

import * as schema from './schema';

/** Typed database handle used by every repository. */
export type Database = ReturnType<typeof createDatabase>;

/** The database or an open transaction: anything queries and writes can run on. */
export type DbExecutor = BaseSQLiteDatabase<'sync', SQLiteRunResult, typeof schema>;

function createDatabase(sqlite: ReturnType<typeof useSQLiteContext>) {
  return drizzle(sqlite, { schema });
}

/** Returns the app's database. Only works below DatabaseGate. */
export function useDatabase(): Database {
  const sqlite = useSQLiteContext();
  return useMemo(() => createDatabase(sqlite), [sqlite]);
}

/**
 * Empties a table so that live screens notice. Without the condition SQLite clears the whole table in
 * one go and doesn't report the deleted rows, so `useLiveQuery` would keep showing them.
 */
export function deleteAllRows(db: DbExecutor, table: SQLiteTable) {
  db.delete(table)
    .where(sql`1`)
    .run();
}
