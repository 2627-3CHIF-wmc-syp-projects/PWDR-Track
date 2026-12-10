# CLAN CHALLENGES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per challenge: a goal for a time span, either reached together by a clan ("Vertical week · Ski 150 000 m together before Sunday night") or decided between clans (clan vs clan). Challenges are created by the system (for example a new weekly challenge every Monday), not by users.

Which clans take part and how they did is in [`clan_challenge_results`](CLAN-CHALLENGE-RESULTS.md).

Screens: Clans ("Challenge · 3 days left"), Challenge, Rewards.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `name` | `text` | no | "Vertical week" |
| `description` | `text` | yes | "Ski 150 000 m together before Sunday night." |
| `kind` | `text` | no | Check: `kind in ('clan_goal','clan_vs_clan')` |
| `period` | `text` | no | Check: `period in ('week','season')` |
| `season_id` | `uuid` | no | Foreign key to `seasons` |
| `metric` | `text` | no | Check: `metric in ('vertical_m','distance_m','ski_days','activities')`. Never top speed |
| `goal_value` | `double precision` | yes | Target for `'clan_goal'` (150 000). `null` for `'clan_vs_clan'`, where the higher total wins |
| `starts_at` | `timestamptz` | no | Start |
| `ends_at` | `timestamptz` | no | End. Check: after `starts_at` |
| `reward_badge_id` | `uuid` | yes | Foreign key to `badges`. Badge every member gets when the clan wins or reaches the goal ("Glacier badge") |
| `created_at` | `timestamptz` | no | Default `now()` |

While a challenge runs, progress ("108 050 / 150 000 m · 72 % · 3 days left") and contributions are calculated on request from the members' activities between `starts_at` and `ends_at`. When it ends, a job writes the final numbers into `clan_challenge_results` and `clan_challenge_contributions` and hands out badges.

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_challenges_pkey` | Primary key on `id` |
| `clan_challenges_kind_ck` | Allowed kinds |
| `clan_challenges_period_ck` | Allowed periods |
| `clan_challenges_metric_ck` | Allowed metrics |
| `clan_challenges_goal_ck` | `clan_goal` has a `goal_value > 0`, `clan_vs_clan` has none |
| `clan_challenges_time_ck` | `ends_at > starts_at` |
| `clan_challenges_ends_at_idx` | Index on `ends_at` (running challenges, job for ended ones) |
| `clan_challenges_season_id_idx` | Index on `season_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `season_id` | `seasons.id` | `restrict` |
| `reward_badge_id` | `badges.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All challenges | Nothing |
| System (API jobs) | All | Create, close |

## Open questions

- None.
