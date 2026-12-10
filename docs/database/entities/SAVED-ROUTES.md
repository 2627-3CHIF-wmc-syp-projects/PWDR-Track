# SAVED ROUTES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per route a user saved from the route planner ("Glacier to valley"): a sequence of lifts and runs from a start to a destination in one resort. The steps are in [`saved_route_steps`](SAVED-ROUTE-STEPS.md).

The route is a plan, not a recording. Slope angle and avalanche level are stored as they were when the route was saved, so the user can see what the plan was based on. They are information, not a safety recommendation (proposal, non-goals).

Screens: Route planner, Route steps, Saved routes.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `resort_id` | `uuid` | no | Foreign key to `resorts` |
| `name` | `text` | no | Default suggested by the app, editable. 1 to 100 characters |
| `start_label` | `text` | no | "Gletscherjet 1 · top" |
| `end_label` | `text` | no | "Kaprun valley station" |
| `preference` | `text` | no | Check: `in ('easiest','fastest','fewest_lifts')` |
| `distance_m` | `double precision` | no | Sum of the steps |
| `vertical_m` | `double precision` | no | Metres descended on runs |
| `duration_s` | `integer` | no | Estimated time |
| `run_count` | `integer` | no | Number of run steps |
| `lift_count` | `integer` | no | Number of lift steps |
| `hardest_difficulty` | `text` | no | Hardest piste on the route. Same values as `activity_segments.difficulty` |
| `max_slope_deg` | `real` | yes | Steepest slope on the route at the time of saving |
| `avalanche_level` | `smallint` | yes | Regional avalanche danger level (1 to 5) at the time of saving. `null` if unknown |
| `track` | `geometry(LineString, 4326)` | no | Line of the whole route |
| `visibility` | `text` | no | Default `'private'`. Check: `in ('private','friends','public')` ("Shared by Mia") |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

## Constraints and indexes

| Name | Definition |
|---|---|
| `saved_routes_pkey` | Primary key on `id` |
| `saved_routes_preference_ck` | Allowed preferences |
| `saved_routes_visibility_ck` | Allowed visibility values |
| `saved_routes_avalanche_level_ck` | `avalanche_level` is `null` or between 1 and 5 |
| `saved_routes_user_id_resort_id_idx` | Index on `(user_id, resort_id)`: Saved routes, filtered by resort |
| `saved_routes_resort_id_idx` | Index on `resort_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `resort_id` | `resorts.id` | `cascade` (a route makes no sense without its resort) |

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | All columns | Create, rename, change visibility, delete |
| Others | If allowed by `visibility` (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Nothing. They can save their own copy |

## Open questions

- None.
