# RUN GRADINGS

Back to [entity index](../ENTITIES.md)

## Purpose

The off-piste grading of a published freeride run, given by the person who published it: terrain type, cliffs, drops and an overall difficulty. One row per published off-piste run at most.

A separate table keeps these columns out of the many piste runs that never have them.

The grading describes the terrain as the skier experienced it. It is not an avalanche assessment or a safety recommendation (proposal, non-goals), and the app says so next to it.

Screens: Run page (freeride), publish sheet for off-piste runs, Run search filters.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `published_run_id` | `uuid` | no | Primary key and foreign key to `published_runs` (1:1) |
| `terrain_type` | `text` | no | Check: `in ('open_slope','trees','couloir','bowl','ridge','mixed')` |
| `has_cliffs` | `boolean` | no | Default `false`. Cliffs in or next to the line |
| `max_drop_m` | `real` | yes | Highest drop that cannot be avoided. `null` if none |
| `max_slope_deg` | `real` | yes | Steepest part in degrees, from the terrain model or the user |
| `difficulty` | `text` | no | Overall grading. Check: `in ('easy','moderate','difficult','very_difficult','extreme')` |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

## Constraints and indexes

| Name | Definition |
|---|---|
| `run_gradings_pkey` | Primary key on `published_run_id` |
| `run_gradings_terrain_type_ck` | Allowed terrain types |
| `run_gradings_difficulty_ck` | Allowed difficulty values |
| `run_gradings_drop_ck` | `max_drop_m` is `null` or ≥ 0 |
| `run_gradings_slope_ck` | `max_slope_deg` is `null` or between 0 and 90 |

The API only accepts a grading for a run with `published_runs.difficulty = 'off_piste'`.

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `published_run_id` | `published_runs.id` | `cascade` |

## Access rules

Same as the published run it belongs to: the owner writes, everyone who can see the run reads.

## Open questions

- None.
