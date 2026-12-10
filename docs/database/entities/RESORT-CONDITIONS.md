# RESORT CONDITIONS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per resort with the latest snow and avalanche report and the open piste and lift totals ("Snow on top 185 cm · New snow 24 h 15 cm · Avalanche danger 3 above 2 400 m · 98 of 110 km open · 22 of 24 lifts"). Cached from external providers (see [resort information](../RESORT-INFORMATION.md)).

Screens: Resort info, Resort info · Pistes & lifts summary.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `resort_id` | `uuid` | no | Primary key and foreign key to `resorts` (1:1) |
| `snow_depth_top_m` | `real` | yes | Snow depth at the top |
| `snow_depth_base_m` | `real` | yes | Snow depth at the valley |
| `new_snow_24h_m` | `real` | yes | New snow in the last 24 hours |
| `avalanche_level` | `smallint` | yes | 1 to 5, from the regional avalanche warning service |
| `avalanche_above_m` | `integer` | yes | Altitude above which the level applies |
| `pistes_open_km` | `real` | yes | Open piste length |
| `pistes_total_km` | `real` | yes | Total piste length |
| `lifts_open` | `integer` | yes | Open lifts |
| `lifts_total` | `integer` | yes | Total lifts |
| `reported_at` | `timestamptz` | yes | Time of the report from the provider ("updated 07:30") |
| `provider` | `text` | no | Which provider the data came from |
| `fetched_at` | `timestamptz` | no | When the job last fetched it |

## Constraints and indexes

| Name | Definition |
|---|---|
| `resort_conditions_pkey` | Primary key on `resort_id` |
| `resort_conditions_avalanche_level_ck` | `null` or between 1 and 5 |
| `resort_conditions_open_ck` | Open values are not larger than the totals |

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
