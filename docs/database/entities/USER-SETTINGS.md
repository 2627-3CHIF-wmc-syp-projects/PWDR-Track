# USER SETTINGS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user with the privacy, notification and app settings. It is created in the same transaction as the `users` row, so every user always has exactly one row with the defaults below.

Settings are columns, not key-value rows or JSON: every setting has a type, a default and a check, and the API and the shared TypeScript type (#56) stay in sync with one table.

Screens: Privacy settings ("Who sees new activities", "Location"), Profile ("Privacy · New activities: private"), Settings, theme and language switching (#97).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | `uuid` | no | Primary key and foreign key to `users` (1:1) |
| **Privacy** | | | |
| `default_visibility` | `text` | no | Default `'private'`. Check: `in ('private','friends','public')`. Copied into each new activity, which can be changed later ("Applies to every new recording. You can change it per activity later."). Stays `'private'` until the email is verified (see [`users`](USERS.md)) |
| `hide_start_end` | `boolean` | no | Default `true`. "Hide start and end": trims a fixed **100 m** around where a run begins and ends when others view it. The 100 m is a constant in the API, not a column |
| `show_on_buddies_map` | `boolean` | no | Default `false`. "Show me on buddies map" |
| `show_in_rankings` | `boolean` | no | Default `true`. "Appear in clan rankings". A user is in at most one clan, so one flag per user is enough |
| **Notifications** | | | |
| `notify_friend_requests` | `boolean` | no | Default `true`. New friend requests and accepted requests |
| `notify_social` | `boolean` | no | Default `true`. Likes and comments on own activities, runs and notes |
| `notify_clans` | `boolean` | no | Default `true`. Clan invites, challenge start and results |
| `notify_check_ins` | `boolean` | no | Default `true`. "I am OK" check-ins from friends (#92) |
| **App** | | | |
| `theme` | `text` | no | Default `'system'`. Check: `in ('system','light','dark')` |
| `language` | `text` | no | Default `'en'`. Check: `in ('en','de')`. Values must match #97 |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

Notification settings decide whether the API sends a push message. Whether a device can receive pushes at all is stored per device in [`user_sessions`](USER-SESSIONS.md).

## Constraints and indexes

| Name | Definition |
|---|---|
| `user_settings_pkey` | Primary key on `user_id` |
| `user_settings_default_visibility_ck` | `check (default_visibility in ('private','friends','public'))` |
| `user_settings_theme_ck` | `check (theme in ('system','light','dark'))` |
| `user_settings_language_ck` | `check (language in ('en','de'))` |

No extra index: the primary key is the foreign key.

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | All columns | All columns except `user_id` and timestamps |
| Everyone else | Nothing | Nothing |

Other tables never read settings directly from the client. The API reads them when it decides something for another person, for example whether to place a user on the buddies map or in a clan ranking.

The settings and profile screens in the mockups are a proposal. The columns above are the agreed data; the screens will be built from them later.

## Open questions

- None.
