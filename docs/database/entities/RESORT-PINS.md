# RESORT PINS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per resort a user has given a custom pin on their resort map: an own icon and an optional short label. Resorts without a row show the default pin (or the visited and bucket list pins, which are derived).

Screens: Resort map, Resort selected.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | `uuid` | no | Primary key (part 1) and foreign key to `users` |
| `resort_id` | `uuid` | no | Primary key (part 2) and foreign key to `resorts` |
| `icon` | `text` | no | Check: `icon in ('star','heart','flag','home','snowflake')` |
| `label` | `text` | yes | Up to 30 characters, shown next to the pin |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

Pin colours are not stored; the app takes them from the colour palette.

## Which pin a resort shows

1. A custom pin from this table, if there is one.
2. Otherwise a bookmark if it is on the user's [bucket list](BUCKET-LIST-ENTRIES.md).
3. Otherwise a check if the user has a finished activity there ("Visited · 12", calculated from `activities.resort_id`).
4. Otherwise the default pin.

## Constraints and indexes

| Name | Definition |
|---|---|
| `resort_pins_pkey` | Primary key on `(user_id, resort_id)` |
| `resort_pins_icon_ck` | Allowed icons |
| `resort_pins_resort_id_idx` | Index on `resort_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `resort_id` | `resorts.id` | `cascade` |

## Access rules

Only the user reads and writes their own pins.

## Open questions

- None.
