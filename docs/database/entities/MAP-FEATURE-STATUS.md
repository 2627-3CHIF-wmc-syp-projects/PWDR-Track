# MAP FEATURE STATUS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per piste, lift or park of a resort with its live status ("Kristall · Groomed 07:30 · 1.8 km · Open", "Wurmkogl · Lift on wind hold since 10:20"). Pistes and lifts themselves come from the map data (OpenSkiMap); this table only adds today's status, cached from the resort's provider (see [resort information](../RESORT-INFORMATION.md)).

Screens: Pistes & lifts (Pistes, Lifts, Parks), Run search ("Open runs only", "Closed today"), Route planner.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `resort_id` | `uuid` | no | Foreign key to `resorts` |
| `map_ref` | `text` | no | Primary key. Piste, lift or park in the map data, same value as `activity_segments.map_ref` |
| `kind` | `text` | no | Check: `kind in ('piste','lift','park')` |
| `name` | `text` | no | "Kristall" |
| `difficulty` | `text` | yes | Pistes only. Same values as `activity_segments.difficulty` |
| `status` | `text` | no | Check: `status in ('open','closed','wind_hold','unknown')` |
| `status_note` | `text` | yes | "Race training until 16:00" |
| `status_since` | `timestamptz` | yes | "since 10:20" |
| `groomed_at` | `timestamptz` | yes | Pistes only. `null` = not groomed |
| `length_m` | `real` | yes | From the map data |
| `fetched_at` | `timestamptz` | no | When the job fetched it |

## Constraints and indexes

| Name | Definition |
|---|---|
| `map_feature_status_pkey` | Primary key on `map_ref` |
| `map_feature_status_kind_ck` | Allowed kinds |
| `map_feature_status_status_ck` | Allowed statuses |
| `map_feature_status_resort_id_kind_idx` | Index on `(resort_id, kind)`: Pistes & lifts list of a resort |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `resort_id` | `resorts.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All columns | Nothing |
| Import job | All | Insert or overwrite |

## Open questions

- None.
