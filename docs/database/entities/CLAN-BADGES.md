# CLAN BADGES

Back to [entity index](../ENTITIES.md)

## Purpose

One row each time a clan earns a clan badge ("Clan badges 3 of 9"). Clan badges belong to the clan, not to single members, and are lost when the clan is deleted.

Screens: Rewards ("Clan"), Clans.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `clan_id` | `uuid` | no | Foreign key to `clans` |
| `badge_id` | `uuid` | no | Foreign key to `badges` (scope `'clan'`) |
| `clan_challenge_id` | `uuid` | yes | Foreign key to `clan_challenges` if it was a challenge reward |
| `earned_at` | `timestamptz` | no | When it was earned |
| `created_at` | `timestamptz` | no | Default `now()` |

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_badges_pkey` | Primary key on `id` |
| `clan_badges_clan_id_badge_id_idx` | Index on `(clan_id, badge_id)` |
| `clan_badges_badge_id_idx` | Index on `badge_id` (foreign key) |
| `clan_badges_clan_challenge_id_idx` | Index on `clan_challenge_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `clan_id` | `clans.id` | `cascade` |
| `badge_id` | `badges.id` | `restrict` |
| `clan_challenge_id` | `clan_challenges.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | Badges of any clan | Nothing |
| System (API) | All | Insert when earned |

## Open questions

- None.
