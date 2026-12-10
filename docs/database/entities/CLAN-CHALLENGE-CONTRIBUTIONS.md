# CLAN CHALLENGE CONTRIBUTIONS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per member and finished challenge: how much they added to their clan's total ("Contributions: Mia K 21 340 m, Jonas B 19 880 m, …"). Written once when the challenge ends. While a challenge runs, contributions are calculated on request.

Only a total is stored, never a link to activities.

Screens: Challenge (contributions), Rewards.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `clan_challenge_id` | `uuid` | no | Primary key (part 1) and foreign key to `clan_challenges` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users` |
| `clan_id` | `uuid` | no | Foreign key to `clans`. The clan the user contributed to |
| `value` | `double precision` | no | Total in the challenge's metric. Check: ≥ 0 |
| `created_at` | `timestamptz` | no | Default `now()` |

Members with `user_settings.show_in_rankings` off still count towards the clan total, but their row is shown without a name ("3 others") to the other members.

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_challenge_contributions_pkey` | Primary key on `(clan_challenge_id, user_id)` |
| `clan_challenge_contributions_value_ck` | `value >= 0` |
| `clan_challenge_contributions_clan_id_idx` | Index on `(clan_id, clan_challenge_id)` (foreign key, contributions of a clan) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `clan_challenge_id` | `clan_challenges.id` | `cascade` |
| `user_id` | `users.id` | `cascade` (the clan total in `clan_challenge_results` stays) |
| `clan_id` | `clans.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Members of the clan | All rows of their clan, names hidden for members who opted out of rankings | Nothing |
| The user | Own rows, also after leaving the clan | Nothing |
| System (API jobs) | All | Insert when a challenge ends |

## Open questions

- None.
