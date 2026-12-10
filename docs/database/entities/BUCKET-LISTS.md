# BUCKET LISTS

Back to [entity index](../ENTITIES.md)

## Purpose

One bucket list per user: resorts they want to ski. The list row holds who may see the list; the resorts are in [`bucket_list_entries`](BUCKET-LIST-ENTRIES.md).

The row is created with the first entry. A separate list table (instead of only entries) gives the list one visibility and leaves room for more lists per user later.

Screens: Bucket list ("Ticked off 3 of 8 · Countries 5 to go"), Resort map ("Bucket list · 5").

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users`. Unique: one list per user |
| `visibility` | `text` | no | Default `'private'`. Check: `in ('private','friends','public')` |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

"Ticked off" and "countries to go" are counted from the entries on request.

## Constraints and indexes

| Name | Definition |
|---|---|
| `bucket_lists_pkey` | Primary key on `id` |
| `bucket_lists_user_id_uq` | Unique on `user_id`. Also the index for the foreign key |
| `bucket_lists_visibility_ck` | Allowed visibility values |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | The list | Change visibility, delete |
| Others | If allowed by `visibility` (see [sharing permissions](../SHARING-PERMISSIONS.md)) | Nothing |

## Open questions

- None.
