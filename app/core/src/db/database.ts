import * as SQLite from 'expo-sqlite';
import { MIGRATIONS } from './schema';

const DATABASE_NAME = 'pwdr-track.db';

/** How long a write waits for another connection (for example a headless task run) to finish. */
const BUSY_TIMEOUT_MS = 5000;

let opening: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Applies every migration above the stored `pragma user_version`, each in its own transaction
 * together with the version bump, so a failed migration leaves the previous version intact.
 */
async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const target = MIGRATIONS.length;
  for (;;) {
    let done = false;
    await db.execAsync('begin immediate');
    try {
      // Read inside the write lock, so two connections cannot apply the same migration.
      const row = await db.getFirstAsync<{ user_version: number }>('pragma user_version');
      const version = row?.user_version ?? 0;
      if (version > target) {
        throw new Error(`Database schema version ${version} is newer than this app supports (${target}).`);
      }
      if (version === target) {
        done = true;
      } else {
        await db.execAsync(MIGRATIONS[version]);
        await db.execAsync(`pragma user_version = ${version + 1}`);
      }
      await db.execAsync('commit');
    } catch (e) {
      await db.execAsync('rollback').catch(() => undefined);
      throw e;
    }
    if (done) return;
  }
}

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  // Foreign keys are off by default in SQLite and must be enabled on every connection.
  await db.execAsync(`
    pragma journal_mode = wal;
    pragma foreign_keys = on;
    pragma busy_timeout = ${BUSY_TIMEOUT_MS};
  `);
  await migrate(db);
  return db;
}

/**
 * Returns the shared connection, opening it and migrating the schema on first use. The root
 * layout calls it on app start. The UI and the background task share it while the app process
 * is alive; a headless background run opens and migrates its own.
 */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  opening ??= open().catch((e: unknown) => {
    opening = null;
    throw e;
  });
  return opening;
}

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Runs `task` in a write transaction on the shared connection. Write transactions are queued, so
 * concurrent writers (the foreground watcher, the background task, the UI) never interleave their
 * statements. `begin immediate` takes the write lock up front, so a read-then-write sequence
 * inside `task` cannot be invalidated by another connection.
 *
 * Plain reads may run at any time; a read issued while a transaction is open sees its
 * uncommitted rows.
 */
export function writeTransaction<T>(task: (db: SQLite.SQLiteDatabase) => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const db = await getDatabase();
    await db.execAsync('begin immediate');
    try {
      const result = await task(db);
      await db.execAsync('commit');
      return result;
    } catch (e) {
      await db.execAsync('rollback').catch(() => undefined);
      throw e;
    }
  };
  const result = writeQueue.then(run, run);
  writeQueue = result.catch(() => undefined);
  return result;
}
