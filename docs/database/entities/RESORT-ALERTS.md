# RESORT ALERTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per alert for a resort ("Avalanche danger 3 (considerable) above 2 400 m", "Wurmkogl lifts on wind hold since 10:20", "Gaisberg closed for race training until 16:00"). An alert belongs to exactly one resort; a regional alert that covers several resorts is stored once per resort. Cached from providers (see [resort information](../RESORT-INFORMATION.md)).

Screens: Resort info (alert on top), Alerts ("Active now · 3"), push notifications.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `resort_id` | `uuid` | no | Foreign key to `resorts` |
| `provider` | `text` | no | Source of the alert |
| `external_id` | `text` | no | Id at the provider. Unique together with `provider` and `resort_id`, so a repeated fetch updates instead of duplicating |
| `kind` | `text` | no | Check: `kind in ('avalanche','lift_closure','piste_closure','weather','snow','other')` |
| `severity` | `text` | no | Check: `severity in ('info','warning')` |
| `message` | `text` | no | Text shown in the app |
| `map_ref` | `text` | yes | Affected piste or lift, if any |
| `starts_at` | `timestamptz` | no | Since when it applies |
| `ends_at` | `timestamptz` | yes | Until when it applies. `null` = until further notice |
| `fetched_at` | `timestamptz` | no | When the job last saw it |
| `created_at` | `timestamptz` | no | Default `now()` |

A daily job deletes alerts that ended more than one day ago. When a new alert arrives, the API sends a push message to users whose [subscription](RESORT-ALERT-SUBSCRIPTIONS.md) covers its kind.

## Constraints and indexes

| Name | Definition |
|---|---|
| `resort_alerts_pkey` | Primary key on `id` |
| `resort_alerts_provider_external_id_resort_id_uq` | Unique on `(provider, external_id, resort_id)` |
| `resort_alerts_kind_ck` | Allowed kinds |
| `resort_alerts_severity_ck` | Allowed severities |
| `resort_alerts_resort_id_starts_at_idx` | Index on `(resort_id, starts_at desc)`: active alerts of a resort |
| `resort_alerts_ends_at_idx` | Index on `ends_at` (cleanup job) |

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
