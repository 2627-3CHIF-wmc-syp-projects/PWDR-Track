# NOTE REPLIES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per reply to a community note ("3 replies"). Replies are flat, in time order.

Screens: Photo note, Notes feed, Run notes.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `note_id` | `uuid` | no | Foreign key to `notes` |
| `user_id` | `uuid` | no | Foreign key to `users`. The author |
| `body` | `text` | no | 1 to 280 characters after trimming |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

The reply count is counted on request.

## Constraints and indexes

| Name | Definition |
|---|---|
| `note_replies_pkey` | Primary key on `id` |
| `note_replies_body_len_ck` | Body 1 to 280 characters |
| `note_replies_note_id_created_at_idx` | Index on `(note_id, created_at)`: replies of a note in order, and the count |
| `note_replies_user_id_idx` | Index on `user_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `note_id` | `notes.id` | `cascade` |
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Anyone who can see the note | All replies except those by blocked users | Reply (with a verified email) |
| The author of the reply | Own replies | Edit, delete |
| The author of the note | All replies | Delete any reply |

## Open questions

- None.
