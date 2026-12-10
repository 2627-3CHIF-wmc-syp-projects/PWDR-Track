# USERS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per account. It holds the login data (email, optional password) and the public profile shown on the Profile screen, in friend lists and in clans: display name, avatar, home resort and skill level.

Account data and profile data are kept in one table because they are 1:1 and almost every request needs both. Settings are in a separate table ([`user_settings`](USER-SETTINGS.md)) because they are only read by the owner and change for different reasons.

Screens: Sign up, Log in, Profile, Account, every list that shows another person (friends, clan members, buddies map, comments).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 created by the server |
| `email` | `text` | no | Login email, stored lowercase. Check: `email = lower(email)`. Unique |
| `email_verified_at` | `timestamptz` | yes | Set when the email was confirmed through a link from [`email_tokens`](EMAIL-TOKENS.md). Accounts created through Google or Microsoft get it on creation if the provider says the email is verified. Reset to `null` when the email changes. `null` means the account cannot share anything (see access rules) |
| `password_hash` | `text` | yes | Argon2id hash. `null` for accounts that only use Google or Microsoft |
| `display_name` | `text` | no | "Shown to friends and your clan." Check: 1 to 50 characters after trimming |
| `avatar_path` | `text` | yes | Storage key of the uploaded avatar image, not a full URL. `null` shows the initials ("LH") |
| `home_resort_id` | `uuid` | yes | Foreign key to `resorts` (#90). Shown as "Home resort · Kitzsteinhorn" |
| `skill_level` | `text` | yes | Check: `skill_level in ('beginner','intermediate','advanced','expert')`. `null` until the person picks one |
| `last_login_at` | `timestamptz` | yes | Updated on every successful login |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()`, set by the API on every change |

Password rule from the Sign up screen: at least 10 characters. It is checked by the API before hashing, the database only sees the hash.

## Constraints and indexes

| Name | Definition |
|---|---|
| `users_pkey` | Primary key on `id` |
| `users_email_uq` | Unique on `email` |
| `users_email_lower_ck` | `check (email = lower(email))` |
| `users_display_name_len_ck` | `check (char_length(btrim(display_name)) between 1 and 50)` |
| `users_skill_level_ck` | `check (skill_level in ('beginner','intermediate','advanced','expert'))` |
| `users_home_resort_id_idx` | Index on `home_resort_id` (foreign key) |

A user must be able to log in somehow: either `password_hash` is set or at least one row in `user_identities` exists. This rule spans two tables, so the API enforces it (for example, it refuses to remove the last sign-in method).

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `home_resort_id` | `resorts.id` | `set null` (shared reference data) |

Every table with owned content points at `users.id` with `on delete cascade`, so deleting a row here deletes the whole account (see conventions, D8). Tables in this area: `user_identities`, `user_settings`, `user_sessions`, `email_tokens`.

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | All columns except `password_hash` | `display_name`, `avatar_path`, `home_resort_id`, `skill_level`. `email` and password only through dedicated endpoints that ask for the current password or a fresh login |
| Friends, clan members, other logged-in users | `id`, `display_name`, `avatar_path`, `home_resort_id`, `skill_level` (the public profile) | Nothing |
| Blocked users ([`user_blocks`](USER-BLOCKS.md)) | Nothing; the user is hidden from them | Nothing |
| Not logged in | Nothing | Sign up only |

`password_hash` is never sent to any client. `email` is only shown to the owner (Account row: "lena@example.com · Log out").

### Email verification before sharing

An account whose `email_verified_at` is `null` can log in, record and view its own data, but cannot share. As long as the email is not verified, the API refuses to:

- set the visibility of an activity, run or note to anything other than `'private'`
- set `user_settings.default_visibility` to anything other than `'private'`
- publish runs or community notes, or show the user on the buddies map

Content stays exactly as it is when the email is verified later; the user then chooses what to share. The check lives in the API (conventions, D9), so the tables of later areas only need `users.email_verified_at` to decide.

## Open questions

- None.
