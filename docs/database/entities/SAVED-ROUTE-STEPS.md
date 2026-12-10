# SAVED ROUTE STEPS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per lift or run in a saved route, in order ("Steps · 5": Gletscherjet 1, Kristall, Kristallbahn, Sonnenkar, …).

Name, difficulty and lift type are copies from the map data at the time of saving, like on [`activity_segments`](ACTIVITY-SEGMENTS.md).

Screens: Route steps.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `saved_route_id` | `uuid` | no | Primary key (part 1) and foreign key to `saved_routes` |
| `seq` | `integer` | no | Primary key (part 2). Order in the route, from 1 |
| `kind` | `text` | no | Check: `kind in ('run','lift')` |
| `map_ref` | `text` | no | Piste or lift in the map data (OpenSkiMap) |
| `name` | `text` | no | "Kristall", "Gletscherjet 1" |
| `difficulty` | `text` | yes | Runs only. Same values as `activity_segments.difficulty` |
| `lift_type` | `text` | yes | Lifts only. Same values as `activity_segments.lift_type` |
| `distance_m` | `double precision` | no | Length of the step |
| `vertical_m` | `double precision` | no | Descent (runs) or climb (lifts), positive |
| `duration_s` | `integer` | no | Estimated time |
| `created_at` | `timestamptz` | no | Default `now()` |

Steps are written together with the route and never changed; a changed route is saved as new steps.

## Constraints and indexes

| Name | Definition |
|---|---|
| `saved_route_steps_pkey` | Primary key on `(saved_route_id, seq)` |
| `saved_route_steps_kind_ck` | `kind in ('run','lift')` |
| `saved_route_steps_kind_fields_ck` | Runs have a difficulty and no lift type, lifts the other way round |
| `saved_route_steps_seq_ck` | `seq >= 1` |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `saved_route_id` | `saved_routes.id` | `cascade` |

## Access rules

Same as the route they belong to.

## Open questions

- None.
