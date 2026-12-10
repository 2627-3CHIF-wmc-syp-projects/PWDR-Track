# PHOTOS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per uploaded photo. A photo always belongs to exactly one parent: a note, an activity or a published run. Photos with a position are shown on the map as photo pins.

The image file itself is not in the database. It lives in file storage (object storage or the server's disk), and the row holds its storage key. The API hands out short-lived URLs to people allowed to see the photo.

Screens: Photo note, Add note ("Add a photo"), Notes map (photo pins), Activity and run pages, Image export.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7. Also used in the storage key |
| `user_id` | `uuid` | no | Foreign key to `users`. Who uploaded it |
| `note_id` | `uuid` | yes | Foreign key to `notes` |
| `activity_id` | `uuid` | yes | Foreign key to `activities` |
| `published_run_id` | `uuid` | yes | Foreign key to `published_runs` |
| `storage_key` | `text` | no | Path of the file in storage, for example `photos/<user_id>/<id>.jpg`. Unique |
| `content_type` | `text` | no | Check: `in ('image/jpeg','image/png','image/webp')` |
| `byte_size` | `integer` | no | Check: between 1 and 15 MB |
| `width_px` | `integer` | no | Width in pixels |
| `height_px` | `integer` | no | Height in pixels |
| `location` | `geometry(Point, 4326)` | yes | Where it was taken, for the photo pin. `null` if unknown |
| `taken_at` | `timestamptz` | yes | From the image data |
| `created_at` | `timestamptz` | no | Default `now()` |

Location data inside the image file (EXIF) is removed on upload, so the file never shows more than the row allows.

Photos have no `visibility` column: they are visible to whoever may see their parent (see [sharing permissions](../SHARING-PERMISSIONS.md)).

## Constraints and indexes

| Name | Definition |
|---|---|
| `photos_pkey` | Primary key on `id` |
| `photos_one_parent_ck` | Exactly one of `note_id`, `activity_id`, `published_run_id` is set |
| `photos_storage_key_uq` | Unique on `storage_key` |
| `photos_content_type_ck` | Allowed content types |
| `photos_byte_size_ck` | Size limit |
| `photos_note_id_idx` | Index on `note_id` (foreign key) |
| `photos_activity_id_idx` | Index on `activity_id` (foreign key) |
| `photos_published_run_id_idx` | Index on `published_run_id` (foreign key) |
| `photos_user_id_idx` | Index on `user_id` (foreign key) |
| `photos_location_gix` | Spatial index on `location` (photo pins on the map) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `note_id` | `notes.id` | `cascade` |
| `activity_id` | `activities.id` | `cascade` |
| `published_run_id` | `published_runs.id` | `cascade` |

When a row is deleted, the API deletes the file in storage as well (a cleanup job removes files whose row is gone).

## Access rules

| Who | Read | Write |
|---|---|---|
| The uploader | Own photos | Upload to own notes, activities and runs; delete |
| Others | Photos of parents they may see | Nothing |

## Open questions

- None.
