# CLAN MEMBERS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per member of a clan. A user is in **at most one clan**, a clan has **at most 10 members**.

Screens: Clans, Rankings, Challenge (contributions), Profile.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `clan_id` | `uuid` | no | Primary key (part 1) and foreign key to `clans` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users`. Unique on its own: one clan per user |
| `role` | `text` | no | Default `'member'`. Check: `in ('owner','member')` |
| `joined_at` | `timestamptz` | no | Default `now()`. Decides who becomes owner when the owner leaves |
| `created_at` | `timestamptz` | no | Default `now()` |

## Where the 10-member limit is enforced

**In the database, with a trigger.** The API checks the limit too, to show a friendly message, but only the database can stop two people joining at the same moment.

Before a member is added, the trigger locks the clan row, checks `member_count < 10`, and raises `member_count` by one. Removing a member lowers it. The check on `clans.member_count` (0 to 10) is the final safety net.

## Leaving a clan

| Situation | What happens |
|---|---|
| A member leaves or is removed | Row deleted. Past challenge totals stay (see [`clan_challenge_results`](CLAN-CHALLENGE-RESULTS.md)) |
| The owner leaves, others remain | The member with the earliest `joined_at` becomes owner, in the same transaction |
| The last member leaves | The clan is deleted |

The same rules apply when a member deletes their account.

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_members_pkey` | Primary key on `(clan_id, user_id)` |
| `clan_members_user_id_uq` | Unique on `user_id`: one clan per user |
| `clan_members_one_owner_uq` | Unique on `clan_id` where `role = 'owner'`: exactly one owner per clan |
| `clan_members_role_ck` | Allowed roles |
| `clan_members_limit_trg` | Trigger enforcing the 10-member limit and `member_count` |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `clan_id` | `clans.id` | `cascade` |
| `user_id` | `users.id` | `cascade` (then the owner hand-over or clan deletion above) |

## Access rules

| Who | Read | Write |
|---|---|---|
| Members of the clan | All members and roles | Leave |
| The owner | All members | Remove members, hand over ownership |
| Others | Member count only | Nothing |

## Rankings

Rankings are calculated on request from the members' finished [`activities`](ACTIVITIES.md) (vertical metres, distance, ski days, completed activities, per day, week or season). Members with `user_settings.show_in_rankings` off are left out. Top speed is never a ranking (proposal, non-goals). The rank of the clan among all clans ("Clan rank 3 of 42") is calculated the same way from all clans' weekly vertical metres.

## Open questions

- None.
