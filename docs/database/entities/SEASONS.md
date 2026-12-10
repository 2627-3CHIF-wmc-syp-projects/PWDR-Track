# SEASONS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per ski season ("Season 26/27"). It fixes the date range that the season dashboard, season bests, "compared with last season" and clan season challenges use, so every part of the app agrees on what "this season" means.

Seasons are reference data maintained by the team (one new row per year), not created by users.

Screens: Season dashboard, Profile ("Season 26/27"), Clan rankings (Season tab), season challenges.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `name` | `text` | no | Display name, for example `26/27`. Unique |
| `starts_on` | `date` | no | First day, for example `2026-10-01` |
| `ends_on` | `date` | no | Last day, for example `2027-09-30`. Check: after `starts_on` |
| `created_at` | `timestamptz` | no | Default `now()` |

An activity belongs to the season whose range contains its `activities.skied_on`. Seasons run from 1 October to 30 September, so every ski day of the northern hemisphere belongs to exactly one season.

## Constraints and indexes

| Name | Definition |
|---|---|
| `seasons_pkey` | Primary key on `id` |
| `seasons_name_uq` | Unique on `name` |
| `seasons_range_ck` | `ends_on > starts_on` |
| `seasons_no_overlap_ex` | Exclusion constraint: no two seasons overlap |

## Relationships

None. Other tables refer to seasons: [`clan_challenges`](CLAN-CHALLENGES.md).

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All rows | Nothing |
| Team (migration or admin script) | All rows | Insert next season |

## Open questions

- Southern hemisphere resorts have their season in the middle of the year. Ignored for now, because the app targets the Alps.
