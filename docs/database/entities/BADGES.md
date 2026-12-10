# BADGES

Back to [entity index](../ENTITIES.md)

## Purpose

The catalogue of all rewards: one row per badge that can be earned, either by a user ("Glacier", "Early bird", "10k vertical") or by a clan. Who has earned which badge is in [`user_badges`](USER-BADGES.md) and [`clan_badges`](CLAN-BADGES.md).

Badges are reference data maintained by the team. The rule for earning a badge lives in the API code, identified by `code`.

Screens: Rewards ("Badges 7 of 18", "Clan badges 3 of 9"), Challenge ("Reward: Glacier badge").

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `code` | `text` | no | Stable key used by the API, for example `early_bird`. Unique |
| `scope` | `text` | no | Check: `scope in ('user','clan')` |
| `name` | `text` | no | "Early bird" |
| `description` | `text` | no | "First lift of the day" |
| `icon` | `text` | no | Icon key |
| `is_repeatable` | `boolean` | no | Default `false`. Can be earned more than once ("First lift ×5") |
| `goal_value` | `double precision` | yes | For badges with progress ("All blacks 2 of 5"). Progress itself is calculated on request |
| `created_at` | `timestamptz` | no | Default `now()` |

No badge rewards top speed. "Speed 70" in the mockup is not part of the catalogue (proposal, non-goals).

## Constraints and indexes

| Name | Definition |
|---|---|
| `badges_pkey` | Primary key on `id` |
| `badges_code_uq` | Unique on `code` |
| `badges_scope_ck` | Allowed scopes |

## Relationships

None.

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All badges | Nothing |
| Team (migration) | All | Add or change badges |

## Open questions

- None.
