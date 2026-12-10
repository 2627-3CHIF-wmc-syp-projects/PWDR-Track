# CHECK-IN SETTINGS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user with the "I am OK" check-in settings: whether check-ins are on, after how long without movement the app asks, how long the user has to answer, and whether the last position is sent with an alert. Who gets alerted is in [`check_in_contacts`](CHECK-IN-CONTACTS.md).

Check-ins do not replace emergency services, and the app says so on the settings screen (proposal, non-goals).

Screens: Safety check-ins (settings).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | `uuid` | no | Primary key and foreign key to `users` (1:1) |
| `is_enabled` | `boolean` | no | Default `false`. "Check-ins while recording" |
| `ask_after_s` | `integer` | no | Default `1200` (20 min). Check: `in (600, 1200, 1800)`. "Ask after no movement for" |
| `answer_within_s` | `integer` | no | Default `300` (5 min). Check: `in (180, 300, 600)`. "Time to answer" |
| `is_location_shared` | `boolean` | no | Default `true`. "Share last location": only sent with an alert, never while the user is OK |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

The row is created the first time the user opens the settings; without a row, check-ins are off. The phone caches the settings so it can ask offline.

## Constraints and indexes

| Name | Definition |
|---|---|
| `check_in_settings_pkey` | Primary key on `user_id` |
| `check_in_settings_ask_after_s_ck` | Allowed values |
| `check_in_settings_answer_within_s_ck` | Allowed values |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Access rules

Only the user reads and writes their own settings.

## Open questions

- None.
