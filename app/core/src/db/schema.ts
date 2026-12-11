/**
 * Device SQLite tables, as specified in docs/database/entities/DEVICE-ACTIVITIES.md and
 * DEVICE-LOCATION-POINTS.md. The prototype keeps only the columns it needs; names and types
 * match the spec so the real app can add the remaining columns in a later migration.
 *
 * Omitted from `activities` (no login, resorts or upload in the prototype):
 * `user_id`, `resort_id`, `visibility`, `confirmed_seq`, `is_created_on_server`,
 * `is_finish_confirmed`.
 *
 * SQLite has no uuid, boolean or time types: ids are text (UUID v7), times are integer
 * milliseconds since the Unix epoch. `strict` makes SQLite enforce the declared column types.
 */

export type ActivityStatus = 'recording' | 'paused' | 'finished';

export type ActivityRow = {
  id: string;
  /** Name given by the person; `null` until renamed, then the start time is shown instead. */
  title: string | null;
  /** IANA time zone of the phone at the start, for example `Europe/Vienna`. */
  time_zone: string;
  status: ActivityStatus;
  started_at: number;
  ended_at: number | null;
  /** Highest `seq` written so far; the next point gets `last_seq + 1`. */
  last_seq: number;
};

export type LocationPointRow = {
  activity_id: string;
  seq: number;
  recorded_at: number;
  lat: number;
  lon: number;
  alt_m: number | null;
  accuracy_m: number | null;
  alt_accuracy_m: number | null;
  speed_mps: number | null;
};

/** A fix before it is stored: the database assigns `activity_id` and `seq`. */
export type NewLocationPoint = Omit<LocationPointRow, 'activity_id' | 'seq'>;

/**
 * Schema migrations, applied in order. Migration `n` (1-based) moves the database from
 * `pragma user_version = n - 1` to `n`. Never edit a migration that has shipped; append a new one.
 */
export const MIGRATIONS: readonly string[] = [
  // 1: activities and location points. `if not exists` because builds before the migration
  // runner created these tables without setting `user_version`.
  `
  create table if not exists activities (
    id text not null,
    time_zone text not null,
    status text not null,
    started_at integer not null,
    ended_at integer,
    last_seq integer not null default 0,
    constraint activities_id_pk primary key (id),
    constraint activities_status_ck check (status in ('recording','paused','finished'))
  ) strict;

  -- without rowid stores the rows clustered by (activity_id, seq), so reading an activity's
  -- points in order and deleting a confirmed range are both range scans on the primary key.
  create table if not exists location_points (
    activity_id text not null,
    seq integer not null,
    recorded_at integer not null,
    lat real not null,
    lon real not null,
    alt_m real,
    accuracy_m real,
    alt_accuracy_m real,
    speed_mps real,
    constraint location_points_activity_id_seq_pk primary key (activity_id, seq),
    constraint location_points_activity_id_fk foreign key (activity_id)
      references activities (id) on delete cascade
  ) strict, without rowid;
  `,

  // 2: recordings can be renamed.
  `
  alter table activities add column title text;
  `,
];
