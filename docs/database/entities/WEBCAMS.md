# WEBCAMS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per webcam of a resort ("Hohe Mut · 2 670 m · live, time-lapse from 08:00"). Only the links are stored; images and videos are loaded by the app directly from the provider. The list is refreshed once a day (see [resort information](../RESORT-INFORMATION.md)).

Screens: Resort info (Webcams), Webcams.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `resort_id` | `uuid` | no | Foreign key to `resorts` |
| `external_id` | `text` | no | Id at the provider. Unique together with `provider` |
| `provider` | `text` | no | Webcam provider |
| `name` | `text` | no | "Hohe Mut" |
| `alt_m` | `integer` | yes | Altitude of the camera |
| `image_url` | `text` | no | Latest still image |
| `stream_url` | `text` | yes | Live stream, if offered |
| `timelapse_url` | `text` | yes | Today's time-lapse, if offered |
| `position` | `integer` | no | Order on the resort page |
| `fetched_at` | `timestamptz` | no | When the list was fetched |

Webcams that disappear from the provider are deleted at the next refresh.

## Constraints and indexes

| Name | Definition |
|---|---|
| `webcams_pkey` | Primary key on `id` |
| `webcams_provider_external_id_uq` | Unique on `(provider, external_id)` |
| `webcams_resort_id_position_idx` | Index on `(resort_id, position)`: webcams of a resort in order |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `resort_id` | `resorts.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All columns | Nothing |
| Import job | All | Insert, update, delete |

## Open questions

- None.
