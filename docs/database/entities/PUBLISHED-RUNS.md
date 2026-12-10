# PUBLISHED RUNS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per run a user has published from one of their activities, on a piste or off-piste (freeride). It has its own name, description, line and visibility, independent of the activity ("Kristall stays private until you publish it").

A published run keeps its **own copy** of the line and the numbers. It does not point at an [`activity_segments`](ACTIVITY-SEGMENTS.md) row, because segments are replaced when an activity is recalculated.

Screens: Run page, Visibility sheet, Published, Run search, Resort map (public runs), Compare runs.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `activity_id` | `uuid` | no | Foreign key to `activities` the run was recorded in |
| `resort_id` | `uuid` | yes | Foreign key to `resorts` |
| `started_at` | `timestamptz` | no | Start of the run within the activity |
| `ended_at` | `timestamptz` | no | End of the run. Together with `activity_id` this finds the location points again |
| `name` | `text` | no | Default from the piste name ("Kristall"), editable. 1 to 100 characters |
| `description` | `text` | yes | Up to 1000 characters |
| `map_ref` | `text` | yes | Matched piste in the map data. `null` for off-piste |
| `difficulty` | `text` | no | Check: `in ('green','blue','red','black','ski_route','off_piste')` |
| `distance_m` | `double precision` | no | Copied from the segment |
| `vertical_m` | `double precision` | no | Copied from the segment |
| `duration_s` | `integer` | no | Copied from the segment |
| `top_speed_mps` | `real` | no | Copied from the segment. Shown, never ranked |
| `track` | `geometry(LineString, 4326)` | no | Copy of the simplified line, with the 100 m start and end cut if the owner hides them |
| `visibility` | `text` | no | Default `'private'`. Check: `in ('private','friends','public')` |
| `has_reactions_enabled` | `boolean` | no | Default `true`. "Likes and comments" switch |
| `published_at` | `timestamptz` | yes | First time the visibility left `'private'` |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

Off-piste runs (`difficulty = 'off_piste'`) can have a grading in [`run_gradings`](RUN-GRADINGS.md).

## Constraints and indexes

| Name | Definition |
|---|---|
| `published_runs_pkey` | Primary key on `id` |
| `published_runs_visibility_ck` | Allowed visibility values |
| `published_runs_difficulty_ck` | Allowed difficulty values |
| `published_runs_time_ck` | `ended_at > started_at` |
| `published_runs_user_id_visibility_idx` | Index on `(user_id, visibility)` |
| `published_runs_activity_id_idx` | Index on `activity_id` (foreign key) |
| `published_runs_resort_id_difficulty_idx` | Index on `(resort_id, difficulty)` (Run search, filter by difficulty) |
| `published_runs_map_ref_idx` | Index on `map_ref` (Compare runs on one piste) |
| `published_runs_track_gix` | Spatial index on `track` (runs on the map) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `activity_id` | `activities.id` | `cascade` |
| `resort_id` | `resorts.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | All columns | Create from an own segment, change name, description, visibility, reactions switch, grading; delete |
| Others | If allowed by `visibility` (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Nothing |

## Open questions

- None.
