# RESORTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per ski resort ("St. Anton am Arlberg · Austria · 1 304 – 2 811 m · 305 km · 88 lifts"). Resorts are shared reference data imported from OpenSkiMap, not created by users. Many tables point here: home resort, activities, clans, ratings, bucket lists, notes, resort information.

Pistes and lifts are not copied into the database. The app reads them from OpenSkiMap; tables that need one refer to it by `map_ref` and keep a copy of name and difficulty.

Screens: Resort map, Resort selected, Resort page, Bucket list, Run search, Resort info, Record ("Resort · detected from your location").

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `openskimap_id` | `text` | no | Id of the ski area in OpenSkiMap. Unique. Used by the import to update rows |
| `name` | `text` | no | "St. Anton am Arlberg" |
| `country_code` | `text` | no | ISO 3166-1 alpha-2, for example `AT`. Check: two upper-case letters |
| `region` | `text` | yes | "Ötztal", "Kaprun" |
| `location` | `geometry(Point, 4326)` | no | Centre of the resort, for the map pin and "resorts near me" |
| `area` | `geometry(MultiPolygon, 4326)` | yes | Outline of the ski area, for detecting the resort of a recording |
| `min_alt_m` | `integer` | yes | Lowest point (1 304) |
| `max_alt_m` | `integer` | yes | Highest point (2 811) |
| `piste_km` | `real` | yes | Total length of pistes ("305 km") |
| `lift_count` | `integer` | yes | Number of lifts ("88") |
| `website_url` | `text` | yes | Official website |
| `rating_avg` | `real` | yes | Average of [`resort_ratings`](RESORT-RATINGS.md), kept up to date by the API when a rating changes. `null` without ratings |
| `rating_count` | `integer` | no | Default `0`. Number of ratings |
| `imported_at` | `timestamptz` | no | Last import from OpenSkiMap |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

`rating_avg` and `rating_count` are stored, because every pin on the resort map shows them and averaging all ratings for every pin on every map move would be too slow.

## Constraints and indexes

| Name | Definition |
|---|---|
| `resorts_pkey` | Primary key on `id` |
| `resorts_openskimap_id_uq` | Unique on `openskimap_id` |
| `resorts_country_code_ck` | Two upper-case letters |
| `resorts_alt_ck` | `min_alt_m <= max_alt_m` when both are set |
| `resorts_location_gix` | Spatial index on `location` (resorts in the visible map area, near me) |
| `resorts_area_gix` | Spatial index on `area` (which resort am I in) |
| `resorts_name_trgm_idx` | Trigram index on `name` ("Search resorts") |

## Relationships

None outgoing. Foreign keys pointing here use `set null`, `restrict` or `cascade` as described in each table, because resorts are shared reference data (conventions, D8).

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All columns | Nothing |
| Import job | All | Insert and update from OpenSkiMap |

Resorts that disappear from OpenSkiMap are not deleted, because activities and ratings refer to them.

## Open questions

- None.
