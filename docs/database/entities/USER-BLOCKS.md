# USER BLOCKS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user that someone has blocked. A block is one-sided to create and to undo, but it hides both people from each other.

Screens: Privacy settings ("Your data · Blocked users · None"), the menu on another person's profile, comments and notes (block from there).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `blocker_id` | `uuid` | no | Primary key (part 1) and foreign key to `users`. The person who blocks |
| `blocked_id` | `uuid` | no | Primary key (part 2) and foreign key to `users`. The person who is blocked |
| `created_at` | `timestamptz` | no | Default `now()` |

Unblocking deletes the row. Rows never change, so there is no `updated_at`.

## What a block does

Creating a block runs in one transaction:

1. Insert the row.
2. Delete the friendship or pending request between the two, in either direction ([`friendships`](FRIENDSHIPS.md)).
3. Delete pending clan invites between the two (#89).

While the row exists, in **both directions**:

- Neither can see the other's profile, activities, runs, notes, photos, comments or position on the buddies map, even if they are `'public'`. The API answers as if the content did not exist.
- Neither can send the other a friend request or a clan invite.
- Neither can like, comment on or reply to the other's content.

Things that stay as they are: existing likes and comments (they are hidden from the other person, not deleted) and clan membership. Being in the same clan does not lift a block: each one's row is left out of the clan ranking the other sees (see [sharing permissions](../SHARING-PERMISSIONS.md)).

Unblocking does not restore a deleted friendship. They have to send a new request.

## Constraints and indexes

| Name | Definition |
|---|---|
| `user_blocks_pkey` | Primary key on `(blocker_id, blocked_id)`. Also the index for `blocker_id` ("Blocked users" list) |
| `user_blocks_not_self_ck` | `check (blocker_id <> blocked_id)` |
| `user_blocks_blocked_id_idx` | Index on `blocked_id` (is anyone blocking the viewer?) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `blocker_id` | `users.id` | `cascade` |
| `blocked_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Blocker | Own rows, with the public profile of each blocked person | Insert (block), delete (unblock) |
| Blocked person | Nothing. They are never told that they were blocked | Nothing |
| Everyone else | Nothing | Nothing |

Blocking works without a verified email, so it is always possible to protect oneself.