# USER SESSIONS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per logged-in device or browser.

## Decision: short access token + stored refresh token

| Token | Lifetime | Stored in the database | Sent as |
|---|---|---|---|
| Access token (JWT, signed by the API, contains `user_id` and `session_id`) | 15 minutes | No | `Authorization: Bearer` header |
| Refresh token (random 32 bytes) | 90 days, extended on use | Only as SHA-256 hash in this table | Mobile: secure storage on the phone. Browser: `httpOnly`, `Secure`, `SameSite=Strict` cookie |

Why:

- Most requests only check the JWT signature, no database lookup. This matters for uploads of location points.
- Logging out, "Log out" on another device and deleting the account work at once for the refresh token and within 15 minutes for the access token.
- A stolen database does not contain usable tokens, only hashes.
- The phone can stay logged in for a whole season without asking for the password again, which matters for recordings that upload days later.

On every refresh the API creates a new refresh token and replaces the hash (rotation). If an old token is presented again, the session is deleted, because the token was probably copied.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7. Also put into the access token |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `refresh_token_hash` | `bytea` | no | SHA-256 of the current refresh token. Unique |
| `previous_token_hash` | `bytea` | yes | Hash of the token before the last rotation, to detect reuse |
| `platform` | `text` | no | Check: `in ('android','web')` |
| `device_name` | `text` | yes | For example "Pixel 8" or "Firefox on Windows", for a future "Logged-in devices" list |
| `push_token` | `text` | yes | Expo push token of this device. `null` in the browser or when notifications are not allowed |
| `last_used_at` | `timestamptz` | no | Default `now()`, updated on every refresh |
| `expires_at` | `timestamptz` | no | `last_used_at` + 90 days |
| `created_at` | `timestamptz` | no | Default `now()` (= login time) |

Logging out deletes the row (hard delete, conventions D8). A daily job deletes rows with `expires_at < now()`.

## Constraints and indexes

| Name | Definition |
|---|---|
| `user_sessions_pkey` | Primary key on `id` |
| `user_sessions_refresh_token_hash_uq` | Unique on `refresh_token_hash` (lookup on refresh) |
| `user_sessions_previous_token_hash_idx` | Index on `previous_token_hash` (reuse detection) |
| `user_sessions_user_id_idx` | Index on `user_id` (list or delete all sessions of a user, find push tokens) |
| `user_sessions_expires_at_idx` | Index on `expires_at` (cleanup job) |
| `user_sessions_push_token_uq` | Unique on `push_token` where `push_token is not null`: a phone that logs in with a new account moves its push token to the new session |
| `user_sessions_platform_ck` | `check (platform in ('android','web'))` |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | Own sessions without the hash columns (`platform`, `device_name`, `last_used_at`, `created_at`) | Delete own sessions (log out), set `push_token` of the current session |
| Everyone else | Nothing | Nothing |

Changing the password deletes all sessions of the user except the current one. Resetting it through an email link deletes all sessions.

## Open questions

- None.
