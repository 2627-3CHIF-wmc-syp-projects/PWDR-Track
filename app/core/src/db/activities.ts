import { uuidv7 } from '../lib/uuid';
import { getDatabase, writeTransaction } from './database';
import type { ActivityRow, LocationPointRow, NewLocationPoint } from './schema';

export type ActivitySummary = ActivityRow & { point_count: number };

export type AppendResult = {
  /** Number of points stored by this call. */
  inserted: number;
  /** `last_seq` of the activity after the call. */
  lastSeq: number;
};

function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/**
 * Creates a recording with a new UUID v7 id. Only one recording may be active (recording or
 * paused) at a time.
 */
export function createActivity(): Promise<ActivityRow> {
  return writeTransaction(async (db) => {
    const active = await db.getFirstAsync<{ id: string }>(
      `select id from activities where status in ('recording','paused') limit 1`
    );
    if (active) throw new Error('Another recording is still active.');

    const startedAt = Date.now();
    const activity: ActivityRow = {
      id: uuidv7(startedAt),
      title: null,
      time_zone: deviceTimeZone(),
      status: 'recording',
      started_at: startedAt,
      ended_at: null,
      last_seq: 0,
    };
    await db.runAsync(
      `insert into activities (id, time_zone, status, started_at, ended_at, last_seq)
       values (?, ?, ?, ?, ?, ?)`,
      activity.id,
      activity.time_zone,
      activity.status,
      activity.started_at,
      activity.ended_at,
      activity.last_seq
    );
    return activity;
  });
}

/** Switches an active recording between recording and paused. Finished recordings stay finished. */
export function setActivityPaused(id: string, paused: boolean): Promise<void> {
  return writeTransaction(async (db) => {
    const result = await db.runAsync(
      `update activities set status = ? where id = ? and status in ('recording','paused')`,
      paused ? 'paused' : 'recording',
      id
    );
    if (result.changes === 0) throw new Error('The recording is no longer active.');
  });
}

export function finishActivity(id: string): Promise<void> {
  return writeTransaction(async (db) => {
    await db.runAsync(
      `update activities set status = 'finished', ended_at = ? where id = ? and status != 'finished'`,
      Date.now(),
      id
    );
  });
}

export const TITLE_MAX_LENGTH = 80;

/** Renames a recording. A blank title clears it, so the start time is shown again. */
export function setActivityTitle(id: string, title: string): Promise<void> {
  const trimmed = title.trim().slice(0, TITLE_MAX_LENGTH);
  return writeTransaction(async (db) => {
    await db.runAsync('update activities set title = ? where id = ?', trimmed || null, id);
  });
}

/**
 * Deletes a recording and, through the foreign key cascade, its points. To delete the active
 * recording, use `deleteRecording` in `lib/tracking`, which stops GPS first.
 */
export function deleteActivity(id: string): Promise<void> {
  return writeTransaction(async (db) => {
    await db.runAsync('delete from activities where id = ?', id);
  });
}

/**
 * Stores a batch of fixes for a recording in one transaction. Each stored point gets
 * `seq = last_seq + 1`, and `last_seq` is updated in the same transaction.
 *
 * The foreground watcher and the background task report overlapping fixes, and Android may
 * deliver a cached fix from before the start. A fix is therefore stored only if it is newer
 * than the activity's newest point and not older than its start. Fixes for a recording that is
 * paused or finished are dropped.
 */
export function appendPoints(activityId: string, points: readonly NewLocationPoint[]): Promise<AppendResult> {
  return writeTransaction(async (db) => {
    const activity = await db.getFirstAsync<Pick<ActivityRow, 'status' | 'started_at' | 'last_seq'>>(
      'select status, started_at, last_seq from activities where id = ?',
      activityId
    );
    if (!activity) return { inserted: 0, lastSeq: 0 };
    if (activity.status !== 'recording' || !points.length) return { inserted: 0, lastSeq: activity.last_seq };

    const newest = await db.getFirstAsync<Pick<LocationPointRow, 'recorded_at'>>(
      'select recorded_at from location_points where activity_id = ? and seq = ?',
      activityId,
      activity.last_seq
    );
    let after = Math.max(newest?.recorded_at ?? -Infinity, activity.started_at - 1);
    const fresh = [...points]
      .sort((a, b) => a.recorded_at - b.recorded_at)
      .filter((point) => {
        if (point.recorded_at <= after) return false;
        after = point.recorded_at;
        return true;
      });
    if (!fresh.length) return { inserted: 0, lastSeq: activity.last_seq };

    let seq = activity.last_seq;
    const insert = await db.prepareAsync(
      `insert into location_points
         (activity_id, seq, recorded_at, lat, lon, alt_m, accuracy_m, alt_accuracy_m, speed_mps)
       values
         ($activity_id, $seq, $recorded_at, $lat, $lon, $alt_m, $accuracy_m, $alt_accuracy_m, $speed_mps)`
    );
    try {
      for (const point of fresh) {
        seq += 1;
        await insert.executeAsync({
          $activity_id: activityId,
          $seq: seq,
          $recorded_at: point.recorded_at,
          $lat: point.lat,
          $lon: point.lon,
          $alt_m: point.alt_m,
          $accuracy_m: point.accuracy_m,
          $alt_accuracy_m: point.alt_accuracy_m,
          $speed_mps: point.speed_mps,
        });
      }
    } finally {
      await insert.finalizeAsync();
    }
    await db.runAsync('update activities set last_seq = ? where id = ?', seq, activityId);
    return { inserted: fresh.length, lastSeq: seq };
  });
}

/** All points of a recording in `seq` order. */
export async function getPoints(activityId: string): Promise<LocationPointRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<LocationPointRow>(
    'select * from location_points where activity_id = ? order by seq',
    activityId
  );
}

/** The columns needed to draw a recording on the map. */
export type TrackPoint = Pick<LocationPointRow, 'seq' | 'recorded_at' | 'lat' | 'lon' | 'accuracy_m'>;

/** Points of a recording with `seq` above `afterSeq`, in `seq` order. Pass 0 for all points. */
export async function getTrackPoints(activityId: string, afterSeq: number): Promise<TrackPoint[]> {
  const db = await getDatabase();
  return db.getAllAsync<TrackPoint>(
    `select seq, recorded_at, lat, lon, accuracy_m from location_points
     where activity_id = ? and seq > ?
     order by seq`,
    activityId,
    afterSeq
  );
}

/** The point with the highest `seq`, or `null` if the recording has none. */
export async function getNewestPoint(activityId: string): Promise<LocationPointRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<LocationPointRow>(
    'select * from location_points where activity_id = ? order by seq desc limit 1',
    activityId
  );
}

export async function getActivity(id: string): Promise<ActivityRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<ActivityRow>('select * from activities where id = ?', id);
}

/** The recording that is recording or paused, if any. */
export async function getActiveActivity(): Promise<ActivityRow | null> {
  const db = await getDatabase();
  return db.getFirstAsync<ActivityRow>(
    `select * from activities where status in ('recording','paused') order by started_at desc limit 1`
  );
}

/** All recordings, newest first, with the number of stored points. */
export async function listActivities(): Promise<ActivitySummary[]> {
  const db = await getDatabase();
  return db.getAllAsync<ActivitySummary>(
    `select a.*, (select count(*) from location_points p where p.activity_id = a.id) as point_count
     from activities a
     order by a.started_at desc`
  );
}
