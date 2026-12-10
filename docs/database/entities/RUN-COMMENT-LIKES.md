# RUN COMMENT LIKES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user who liked a comment on a published run (the heart with a number under each comment).

Screens: Published, Comments.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `run_comment_id` | `uuid` | no | Primary key (part 1) and foreign key to `run_comments` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users` |
| `created_at` | `timestamptz` | no | Default `now()` |

The count is counted on request, not stored.

## Constraints and indexes

| Name | Definition |
|---|---|
| `run_comment_likes_pkey` | Primary key on `(run_comment_id, user_id)` |
| `run_comment_likes_user_id_idx` | Index on `user_id` (foreign key) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `run_comment_id` | `run_comments.id` | `cascade` |
| `user_id` | `users.id` | `cascade` |

## Access rules

Same as [`run_likes`](RUN-LIKES.md): anyone who can see the run and its comments can like a comment if the run has reactions enabled.

## Open questions

- None.
