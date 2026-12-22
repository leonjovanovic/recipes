import { eq } from 'drizzle-orm';

import type { CloudAccount } from '@/core/cloudSync';
import type { PackMinutesById } from '@/core/packMinutes';
import type { WeekStage } from '@/core/week';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { useDatabase, type DbExecutor } from './db';
import { appSetting } from './schema';

/** Every stored setting and the shape of its value. */
type SettingValues = {
  /** When the last Sync finished without a network error (ISO, UTC). */
  lastSyncedAt: string;
  /** Where this week's recipes are: picking, shopping or cooking. */
  weekStage: WeekStage;
  /** When Leon last tapped Done shopping (ISO, UTC); null = not since the week started. */
  boughtAt: string | null;
  /** CONTENT_CHECK_VERSION of the last Sync; a different value makes Sync check every file again. */
  contentCheckVersion: number;
  /** The GitHub account of the cloud backup; null = signed out. */
  cloudAccount: CloudAccount | null;
  /** Minutes printed on packs (e.g. the spaghetti bag), by product id, as Leon set them. */
  packMinutes: PackMinutesById;
};

type SettingKey = keyof SettingValues;

/** Saves a setting (null removes it). */
export function writeSetting<Key extends SettingKey>(
  db: DbExecutor,
  key: Key,
  value: SettingValues[Key],
) {
  if (value === null) {
    db.delete(appSetting).where(eq(appSetting.key, key)).run();
    return;
  }
  db.insert(appSetting)
    .values({ key, value })
    .onConflictDoUpdate({ target: appSetting.key, set: { value } })
    .run();
}

/** A setting, read once; undefined when it was never saved. */
export function readSetting<Key extends SettingKey>(
  db: DbExecutor,
  key: Key,
): SettingValues[Key] | undefined {
  const row = db.select().from(appSetting).where(eq(appSetting.key, key)).get();
  return row?.value as SettingValues[Key] | undefined;
}

/** A setting, updating live; undefined when it was never saved. */
export function useSetting<Key extends SettingKey>(key: Key): SettingValues[Key] | undefined {
  const db = useDatabase();
  const { data } = useLiveQuery(db.select().from(appSetting).where(eq(appSetting.key, key)));
  return data[0]?.value as SettingValues[Key] | undefined;
}
