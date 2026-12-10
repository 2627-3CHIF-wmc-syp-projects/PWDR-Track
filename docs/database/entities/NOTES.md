# NOTES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per community note pinned to a spot on the mountain: a tip for a restaurant or break, a note about a run, or a note about conditions ("Icy patch below the steep pitch"). A note can have a photo ([`photos`](PHOTOS.md)), upvotes ([`note_upvotes`](NOTE-UPVOTES.md)) and replies ([`note_replies`](NOTE-REPLIES.md)).

Screens: Notes map, Photo note, Run notes, Add note, Notes feed (Top, New, Nearby).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users`. The author |
| `resort_id` | `uuid` | yes | Foreign key to `resorts`, found from the position |
| `kind` | `text` | no | Check: `kind in ('break_tip','run_note','condition')`. Condition notes are shown as warnings and listed first |
| `body` | `text` | no | 1 to 280 characters after trimming |
| `location` | `geometry(Point, 4326)` | no | Where the pin is |
| `map_ref` | `text` | yes | Piste the note is about, for "Notes on this run" |
| `place_label` | `text` | yes | "Kristall, upper part" |
| `visibility` | `text` | no | Default `'private'` until posted. Check: `in ('private','friends','public')` |
| `expires_at` | `timestamptz` | yes | "Remove after 7 days": `created_at` + 7 days. `null` keeps the note |
| `upvote_count` | `integer` | no | Default `0`. Kept up to date with `note_upvotes` in the same transaction, for sorting by Top |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

A daily job deletes notes past `expires_at`, together with their photos, upvotes and replies.

`upvote_count` is stored because the map and the Top feed sort many notes by it.

## Constraints and indexes

| Name | Definition |
|---|---|
| `notes_pkey` | Primary key on `id` |
| `notes_kind_ck` | Allowed kinds |
| `notes_body_len_ck` | Body 1 to 280 characters |
| `notes_visibility_ck` | Allowed visibility values |
| `notes_upvote_count_ck` | `upvote_count >= 0` |
| `notes_location_gix` | Spatial index on `location` (notes in the map area, Nearby) |
| `notes_resort_id_upvote_count_idx` | Index on `(resort_id, upvote_count desc)` (Top feed) |
| `notes_resort_id_created_at_idx` | Index on `(resort_id, created_at desc)` (New feed) |
| `notes_map_ref_idx` | Index on `map_ref` (Run notes) |
| `notes_user_id_idx` | Index on `user_id` (foreign key) |
| `notes_expires_at_idx` | Index on `expires_at` (cleanup job) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` (a note does not survive the deletion of the account, conventions, D8) |
| `resort_id` | `resorts.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The author | Own notes | Create (with a verified email to share), edit body, kind, position, visibility and expiry; delete |
| Others | If allowed by `visibility` and not blocked (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Upvote and reply only |

Nobody except the author can edit a note.

## Open questions

- None.
