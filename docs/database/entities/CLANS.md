# CLANS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per clan: a small group of up to 10 people who compare their skiing ("Powder Hounds · Kitzsteinhorn · 8 members · Invite only"). Members are in [`clan_members`](CLAN-MEMBERS.md), invites in [`clan_invites`](CLAN-INVITES.md).

Screens: Clans, New clan, Invite, Rankings, Challenge, Rewards, Profile ("Powder Hounds · Clan · 7 of 10 members").

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `name` | `text` | no | 1 to 40 characters after trimming. Unique, ignoring case |
| `badge_icon` | `text` | yes | Key of the chosen clan badge icon. `null` shows the initials ("PH") |
| `home_resort_id` | `uuid` | yes | Foreign key to `resorts` |
| `join_policy` | `text` | no | Default `'invite_only'`. Check: `in ('invite_only','friends_of_members','open')` |
| `invite_code` | `text` | no | Random code for the invite link (`pwdr.app/c/<code>`). Unique. Can be renewed by the owner |
| `member_count` | `integer` | no | Default `0`. Kept up to date by the member trigger (see [`clan_members`](CLAN-MEMBERS.md)). Check: between 0 and 10 |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

The owner is the member with `role = 'owner'` in `clan_members`, so there is no owner column here.

## Constraints and indexes

| Name | Definition |
|---|---|
| `clans_pkey` | Primary key on `id` |
| `clans_name_uq` | Unique index on `lower(name)` |
| `clans_name_len_ck` | Name 1 to 40 characters |
| `clans_join_policy_ck` | Allowed join policies |
| `clans_invite_code_uq` | Unique on `invite_code` |
| `clans_member_count_ck` | `member_count between 0 and 10` |
| `clans_home_resort_id_idx` | Index on `home_resort_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `home_resort_id` | `resorts.id` | `set null` |

A clan is deleted when its last member leaves (conventions, D8). Its members, invites, challenge results and clan badges are deleted with it.

## Access rules

| Who | Read | Write |
|---|---|---|
| Members | All columns | Owner: change name, badge, home resort, join policy, renew invite code |
| Invited users, users with the invite link | Name, badge, home resort, member count | Join, if the join policy allows |
| Other users | Name, badge, home resort, member count, rank in clan rankings | Join only if `join_policy = 'open'` |

`invite_code` is only shown to members.

## Open questions

- None.
