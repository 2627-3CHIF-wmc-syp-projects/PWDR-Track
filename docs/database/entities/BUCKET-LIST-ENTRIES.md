# BUCKET LIST ENTRIES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per resort on a bucket list. An entry is ticked off ("Done") automatically when the user finishes an activity at that resort, or by hand.

Screens: Bucket list ("To ski · 5", "Done · 3", "Next up"), Resort page (bookmark), Resort selected ("On bucket list").

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `bucket_list_id` | `uuid` | no | Primary key (part 1) and foreign key to `bucket_lists` |
| `resort_id` | `uuid` | no | Primary key (part 2) and foreign key to `resorts` |
| `position` | `integer` | no | Order on the list ("Next up" is the lowest open position) |
| `note` | `text` | yes | Up to 200 characters |
| `visited_at` | `timestamptz` | yes | When the entry was ticked off. `null` = still to ski |
| `visited_activity_id` | `uuid` | yes | Foreign key to `activities` that ticked it off. `null` if ticked by hand |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

When an activity is finished, the API sets `visited_at` and `visited_activity_id` on an open entry for the activity's resort. If that activity is deleted, the entry stays ticked off (`visited_activity_id` becomes `null`).

## Constraints and indexes

| Name | Definition |
|---|---|
| `bucket_list_entries_pkey` | Primary key on `(bucket_list_id, resort_id)`: each resort once per list |
| `bucket_list_entries_position_ck` | `position >= 1` |
| `bucket_list_entries_resort_id_idx` | Index on `resort_id` (foreign key) |
| `bucket_list_entries_visited_activity_id_idx` | Index on `visited_activity_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `bucket_list_id` | `bucket_lists.id` | `cascade` |
| `resort_id` | `resorts.id` | `cascade` |
| `visited_activity_id` | `activities.id` | `set null` |

## Access rules

Same as the bucket list: the owner writes, others read if the list's visibility allows. The linked activity is only shown to people who can see that activity.

## Open questions

- None.
