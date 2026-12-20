import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { ContentKind } from '@/core/content';

/** Content files downloaded from GitHub: one row per recipe or product file, already checked. */
export const contentFile = sqliteTable('content_file', {
  path: text().primaryKey(),
  sha: text().notNull(),
  kind: text().$type<ContentKind>().notNull(),
  data: text({ mode: 'json' }).notNull(),
  syncedAt: text().notNull(),
});

/** Small app settings, one JSON value per key. */
export const appSetting = sqliteTable('app_setting', {
  key: text().primaryKey(),
  value: text({ mode: 'json' }).notNull(),
});
