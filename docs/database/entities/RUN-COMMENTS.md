# RUN COMMENTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per comment on a published run. A comment can be a reply to another comment on the same run; replies are one level deep and are shown under the comment they answer.

Comment likes (the heart with a number under each comment) are in [`run_comment_likes`](RUN-COMMENT-LIKES.md).

Screens: Published, Comments ("Comments · 4", oldest first).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `published_run_id` | `uuid` | no | Foreign key to `published_runs` |
| `user_id` | `uuid` | no | Foreign key to `users`. The author |
| `parent_comment_id` | `uuid` | yes | Foreign key to `run_comments` when this is a reply |
| `body` | `text` | no | 1 to 500 characters after trimming |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

## Constraints and indexes

| Name | Definition |
|---|---|
| `run_comments_pkey` | Primary key on `id` |
| `run_comments_body_len_ck` | Body 1 to 500 characters |
| `run_comments_published_run_id_created_at_idx` | Index on `(published_run_id, created_at)`: comments of a run, oldest first |
| `run_comments_user_id_idx` | Index on `user_id` (foreign key) |
| `run_comments_parent_comment_id_idx` | Index on `parent_comment_id` (foreign key) |

The API checks that a reply belongs to the same run as its parent and that the parent is not itself a reply.

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `published_run_id` | `published_runs.id` | `cascade` |
| `user_id` | `users.id` | `cascade` |
| `parent_comment_id` | `run_comments.id` | `cascade` (deleting a comment deletes its replies) |

## Access rules

| Who | Read | Write |
|---|---|---|
| Anyone who can see the run | All comments except those by blocked users | Write a comment or reply if the run has reactions enabled |
| The author | Own comments | Edit, delete |
| The run owner | All comments on the run | Delete any comment on it |

## Open questions

- None.
