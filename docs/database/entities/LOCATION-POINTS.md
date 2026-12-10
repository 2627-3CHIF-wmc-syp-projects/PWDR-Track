# LOCATION POINTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per GPS fix recorded by the phone. This is the raw data and the source of truth: segments, totals, the speed chart and the Day replay are all calculated from it (conventions, D6). It is by far the largest table.

Screens: none directly. Used by the Day summary map, Run page ("Speed along the run"), Day replay, Head to head and the Ski buddies map (newest point of a recording friend).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `activity_id` | `uuid` | no | Primary key (part 1) and foreign key to `activities` |
| `seq` | `integer` | no | Primary key (part 2). Counted up by the phone from 1 without gaps (conventions, D3) |
| `recorded_at` | `timestamptz` | no | Time of the fix from the phone |
| `lat` | `double precision` | no | Latitude, WGS 84. Check: between -90 and 90 |
| `lon` | `double precision` | no | Longitude, WGS 84. Check: between -180 and 180 |
| `alt_m` | `real` | yes | Altitude above sea level as reported by the phone |
| `accuracy_m` | `real` | yes | Horizontal accuracy reported by the phone ("accuracy ±4 m") |
| `alt_accuracy_m` | `real` | yes | Vertical accuracy reported by the phone |
| `speed_mps` | `real` | yes | Speed reported by the phone |
| `is_rejected` | `boolean` | no | Default `false`. Set by the API for implausible fixes (jumps, very poor accuracy). Rejected points are kept but ignored by all calculations |
| `created_at` | `timestamptz` | no | Default `now()` (= time the server received it) |

No geometry column, to keep the table small (conventions, track geometry). Lines for the map are stored per segment in [`activity_segments`](ACTIVITY-SEGMENTS.md).

## Size and partitioning

Assumption: one fix every 2 seconds while recording, about 10 000 points for a full ski day and about 100 bytes per row including the index.

| Scale | Points | Size |
|---|---|---|
| One ski day | ~10 000 | ~1 MB |
| 1 000 users × 20 days per season | ~200 million | ~20 GB |

Decision: **no partitioning at the start.** All reads go through the primary key (one activity, in order), which stays fast at this size. The key `(activity_id, seq)` already allows hash partitioning by `activity_id` later without changing the API.

## Constraints and indexes

| Name | Definition |
|---|---|
| `location_points_pkey` | Primary key on `(activity_id, seq)`. Covers every read: all points of an activity in order, a range of points for one segment, and the newest point of a recording activity |
| `location_points_seq_ck` | `seq >= 1` |
| `location_points_lat_ck` | Latitude between -90 and 90 |
| `location_points_lon_ck` | Longitude between -180 and 180 |

No other indexes, so uploads stay fast.

## Upload without duplicates

1. The phone creates the activity on the server as soon as it has a connection. Sending it again does nothing (same `id`).
2. The phone sends points in batches in `seq` order. The server stores them and ignores points it already has (same `(activity_id, seq)`).
3. The server answers with the highest `seq` up to which it has every point.
4. The phone deletes its local points up to that `seq` and continues with the next batch.

If the connection breaks at any step, the phone simply sends the same batch again. Nothing is lost and nothing is stored twice. Details on the phone side: [`device_location_points`](DEVICE-LOCATION-POINTS.md).

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `activity_id` | `activities.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | All points of own activities | Insert through the upload only. Points are never changed by clients |
| Others | Only through the API, when the activity is visible to them, with the first and last 100 m cut off if the owner has "Hide start and end" on | Nothing |
| Friends on the Ski buddies map | The newest point of a recording activity, if the owner shares their position (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Nothing |

## Open questions

- None.
