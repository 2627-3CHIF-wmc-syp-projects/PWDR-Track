# NOTE UPVOTES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user who upvoted a note. One upvote per user and note.

Screens: Notes map, Notes feed, Run notes, Photo note.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `note_id` | `uuid` | no | Primary key (part 1) and foreign key to `notes` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users` |
| `created_at` | `timestamptz` | no | Default `now()` |

Adding or removing an upvote changes `notes.upvote_count` in the same transaction. Authors cannot upvote their own notes.

## Constraints and indexes

| Name | Definition |
|---|---|
| `note_upvotes_pkey` | Primary key on `(note_id, user_id)`: one upvote per user and note |
| `note_upvotes_user_id_idx` | Index on `user_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `note_id` | `notes.id` | `cascade` |
| `user_id` | `users.id` | `cascade` (and the count is lowered) |

## Access rules

| Who | Read | Write |
|---|---|---|
| Anyone who can see the note | The count and whether they upvoted it themselves | Upvote, remove own upvote |

## Open questions

- None.
