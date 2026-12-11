import * as SQLite from 'expo-sqlite';
import { CREATE_ACTIVITIES, CREATE_LOCATION_POINTS } from './schema';

const DATABASE_NAME = 'pwdr-track.db';

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  // Foreign keys are off by default in SQLite and must be enabled on every connection.
  await db.execAsync(`
    pragma journal_mode = wal;
    pragma foreign_keys = on;
    ${CREATE_ACTIVITIES}
    ${CREATE_LOCATION_POINTS}
  `);
  return db;
}

/**
 * Returns the shared connection, opening it and creating the tables on first use. The UI and
 * the background task share it while the app process is alive; a headless background run opens
 * its own.
 */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  opening ??= open().catch((e: unknown) => {
    opening = null;
    throw e;
  });
  return opening;
}
