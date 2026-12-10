# RUN LIKES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user who liked a published run ("Liked · 12", "Liked by Mia, Jonas and 10 others").

Screens: Run page, Published, Comments.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `published_run_id` | `uuid` | no | Primary key (part 1) and foreign key to `published_runs` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users` |
| `created_at` | `timestamptz` | no | Default `now()` |

Unliking deletes the row. The like count is counted on request (`count(*)` over the primary key), not stored.

## Constraints and indexes

| Name | Definition |
|---|---|
| `run_likes_pkey` | Primary key on `(published_run_id, user_id)`: one like per user and run, and the index for counting |
| `run_likes_user_id_idx` | Index on `user_id` (foreign key, deleting an account) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `published_run_id` | `published_runs.id` | `cascade` |
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Anyone who can see the run | Count and the likers they are allowed to see (blocked users are left out) | Like or unlike, if the run has reactions enabled |
| Everyone else | Nothing | Nothing |

## Open questions

- None.
