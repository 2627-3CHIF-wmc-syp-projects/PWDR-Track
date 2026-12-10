# CLAN CHALLENGE RESULTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per clan taking part in a challenge. For a clan goal every clan takes part on its own; for clan vs clan the system pairs clans. While the challenge runs the result columns are empty; when it ends they hold the final total and rank.

These totals stay when members leave, so past results do not change and do not link to anyone's private activities (conventions, D8).

The per-member numbers are in [`clan_challenge_contributions`](CLAN-CHALLENGE-CONTRIBUTIONS.md).

Screens: Challenge, Rewards, Clans.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `clan_challenge_id` | `uuid` | no | Primary key (part 1) and foreign key to `clan_challenges` |
| `clan_id` | `uuid` | no | Primary key (part 2) and foreign key to `clans` |
| `final_value` | `double precision` | yes | Clan total at the end, in the challenge's metric |
| `final_rank` | `integer` | yes | Rank among the clans of a clan vs clan challenge. `null` for clan goals |
| `is_completed` | `boolean` | yes | Goal reached or challenge won. `null` while running |
| `closed_at` | `timestamptz` | yes | When the job wrote the result |
| `created_at` | `timestamptz` | no | Default `now()` |

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_challenge_results_pkey` | Primary key on `(clan_challenge_id, clan_id)` |
| `clan_challenge_results_closed_ck` | If `closed_at` is set, `final_value` and `is_completed` are set |
| `clan_challenge_results_clan_id_idx` | Index on `clan_id`: challenges of my clan |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `clan_challenge_id` | `clan_challenges.id` | `cascade` |
| `clan_id` | `clans.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Members of the clan | Own clan's rows, and the other clans' totals in a clan vs clan challenge | Nothing |
| Every user | Final ranks in clan vs clan challenges | Nothing |
| System (API jobs) | All | Insert, close |

## Open questions

- None.
