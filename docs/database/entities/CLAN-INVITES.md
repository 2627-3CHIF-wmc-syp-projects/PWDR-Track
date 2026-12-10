# CLAN INVITES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per invitation from a clan member to a specific user ("Invite friends · 3 selected · Send 3 invites"). Joining through the invite link does not need a row; it uses `clans.invite_code`.

Screens: Invite, notifications, Clans (pending invites for me).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `clan_id` | `uuid` | no | Foreign key to `clans` |
| `inviter_id` | `uuid` | no | Foreign key to `users`. The member who invited |
| `invitee_id` | `uuid` | no | Foreign key to `users`. The person invited |
| `status` | `text` | no | Default `'pending'`. Check: `in ('pending','declined')` |
| `expires_at` | `timestamptz` | no | `created_at` + 14 days |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

| Action | What happens |
|---|---|
| Invite | Insert with `'pending'` |
| Accept | The user joins (only if not in another clan and the clan has room), the invite is deleted |
| Decline | `status = 'declined'`. The clan cannot invite the same person again until the row expires |
| Expiry | A daily job deletes rows past `expires_at` |
| Block between inviter and invitee | Invite deleted |

## Constraints and indexes

| Name | Definition |
|---|---|
| `clan_invites_pkey` | Primary key on `id` |
| `clan_invites_clan_id_invitee_id_uq` | Unique on `(clan_id, invitee_id)`: one open invite per clan and person |
| `clan_invites_status_ck` | Allowed statuses |
| `clan_invites_not_self_ck` | `inviter_id <> invitee_id` |
| `clan_invites_invitee_id_status_idx` | Index on `(invitee_id, status)`: my pending invites |
| `clan_invites_inviter_id_idx` | Index on `inviter_id` (foreign key) |
| `clan_invites_expires_at_idx` | Index on `expires_at` (cleanup job) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `clan_id` | `clans.id` | `cascade` |
| `inviter_id` | `users.id` | `cascade` |
| `invitee_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Invitee | Own invites with clan name, badge and inviter | Accept, decline |
| Clan members | Pending invites of their clan | Invite (with a verified email, not blocked users), withdraw |
| Everyone else | Nothing | Nothing |

## Open questions

- None.
