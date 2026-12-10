# ACTIVITIES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per recording, usually one ski day ("Saturday at Kitzsteinhorn"). It holds when and where the day was recorded, who may see it, and the day totals the API calculates once all points are uploaded.

The raw data lives in [`location_points`](LOCATION-POINTS.md), the split into runs and lift rides in [`activity_segments`](ACTIVITY-SEGMENTS.md).

Screens: Record, Save activity, Day summary, Profile ("Recent activities"), Ski buddies map (who is recording right now), Day replay.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 **created by the phone** when recording starts (conventions, D3) |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `resort_id` | `uuid` | yes | Foreign key to `resorts` (#90). Detected from the location at the start, can be changed by the user. `null` if no resort is nearby |
| `title` | `text` | no | Suggested by the app ("Saturday at Kitzsteinhorn"), editable. Check: 1 to 100 characters after trimming |
| `visibility` | `text` | no | Check: `in ('private','friends','public')`. Default copied from `user_settings.default_visibility` (see [sharing permissions](../SHARING-PERMISSIONS.md)) |
| `status` | `text` | no | Default `'recording'`. Check: `in ('recording','processing','finished')`. See status flow below |
| `time_zone` | `text` | no | IANA name of the place of recording, for example `Europe/Vienna` (conventions, time) |
| `started_at` | `timestamptz` | no | Time of the first point |
| `ended_at` | `timestamptz` | yes | Set when the user taps Finish. Check: after `started_at` |
| `skied_on` | `date` | yes | The ski day, calculated by the API from `started_at` in `time_zone`. Used to group by day and season |
| `last_point_seq` | `integer` | yes | Highest `seq` the phone recorded, sent with Finish. Lets the API know when all points have arrived |
| `distance_m` | `double precision` | yes | Distance skied on runs. Lift rides do not count |
| `vertical_m` | `double precision` | yes | Metres descended on runs (positive number) |
| `moving_time_s` | `integer` | yes | Time spent moving on runs and lifts, without breaks |
| `run_count` | `integer` | yes | Number of run segments |
| `lift_count` | `integer` | yes | Number of lift segments |
| `top_speed_mps` | `real` | yes | Fastest plausible speed of the day. Shown, never ranked (proposal, non-goals) |
| `summary_version` | `integer` | yes | Version of the algorithm that calculated the totals and segments. Lets the API find and recalculate old activities when the algorithm improves |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

All total columns are `null` until the status is `'finished'`. While recording, the app shows live numbers it calculates itself on the phone; they are not stored on the server.

## Status flow

| Status | Meaning | Changes to the next status when |
|---|---|---|
| `'recording'` | The phone is still recording. Points arrive in batches whenever there is a connection | The phone sends Finish with `ended_at` and `last_point_seq` |
| `'processing'` | Recording has ended, the API waits for missing points or is calculating | All points `1 … last_point_seq` are stored and the API has calculated segments and totals |
| `'finished'` | Totals and segments are ready, the Day summary can be shown to others | (final) |

Pausing exists only on the phone. During a pause no points are recorded, so the gap shows up in the points and is excluded from `moving_time_s`.

"Discard recording" on the Save activity screen deletes the activity on the phone and, if it was already created on the server, there too.

## Stored or calculated

| Value | Decision | Why |
|---|---|---|
| Day totals (distance, vertical, moving time, runs, lift rides, top speed) | Stored here | Shown in every list, feed and season total. Calculating them from thousands of points on every request would be too slow |
| Totals per run and lift ride | Stored in [`activity_segments`](ACTIVITY-SEGMENTS.md) | Shown on the Day summary and the run page |
| Speed along a run, Day replay | Calculated from `location_points` when requested | Only needed when one run or one day is opened |
| Live numbers while recording | Calculated on the phone only | Must work offline |
| Season totals | Decided in #87 | |

Stored values are never edited by hand. When the algorithm changes, the API recalculates segments and totals from the points and raises `summary_version`.

## Constraints and indexes

| Name | Definition |
|---|---|
| `activities_pkey` | Primary key on `id` |
| `activities_title_len_ck` | Title 1 to 100 characters after trimming |
| `activities_visibility_ck` | `visibility in ('private','friends','public')` |
| `activities_status_ck` | `status in ('recording','processing','finished')` |
| `activities_ended_at_ck` | `ended_at` is `null` or after `started_at` |
| `activities_finished_totals_ck` | If `status = 'finished'`, `ended_at`, `skied_on` and all total columns are set |
| `activities_user_id_started_at_idx` | Index on `(user_id, started_at desc)`: own and friends' activities, newest first |
| `activities_user_id_skied_on_idx` | Index on `(user_id, skied_on)`: days and seasons of a user (#87) |
| `activities_resort_id_idx` | Index on `resort_id` (foreign key, activities at a resort) |
| `activities_recording_idx` | Partial index on `user_id` where `status = 'recording'`: who is on the mountain right now (Ski buddies map) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `resort_id` | `resorts.id` | `set null` |

Deleting an activity deletes its location points and segments (`cascade`) and everything attached to them in later areas (published runs, likes, comments, photos).

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | All columns | Create, upload points, finish, change `title`, `visibility` and `resort_id`, delete |
| Others | The row, if allowed by `visibility` and only once `'finished'` (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Nothing |

Others never see an activity while it is `'recording'` or `'processing'`. The only live information is the position on the Ski buddies map, which follows its own rule.

## Open questions

- None.
