# USER BADGES

Back to [entity index](../ENTITIES.md)

## Purpose

One row each time a user earns a badge. Repeatable badges have several rows ("Early bird · First lift ×5"); other badges at most one.

Screens: Rewards ("Mine"), Profile.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `badge_id` | `uuid` | no | Foreign key to `badges` (scope `'user'`) |
| `clan_challenge_id` | `uuid` | yes | Foreign key to `clan_challenges` if the badge was a challenge reward |
| `earned_at` | `timestamptz` | no | Shown under the badge ("14 Feb") |
| `created_at` | `timestamptz` | no | Default `now()` |

The API checks that a non-repeatable badge is earned only once and that the badge has scope `'user'`.

## Constraints and indexes

| Name | Definition |
|---|---|
| `user_badges_pkey` | Primary key on `id` |
| `user_badges_user_id_badge_id_idx` | Index on `(user_id, badge_id)`: my badges and how often |
| `user_badges_badge_id_idx` | Index on `badge_id` (foreign key) |
| `user_badges_clan_challenge_id_idx` | Index on `clan_challenge_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `badge_id` | `badges.id` | `restrict` |
| `clan_challenge_id` | `clan_challenges.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | Own badges | Nothing |
| Other users who are not blocked | The badges shown on the public profile | Nothing |
| System (API) | All | Insert when earned |

## Open questions

- None.
