# RESORT RATINGS

Back to [entity index](../ENTITIES.md)

## Purpose

One rating per user and resort: stars, quick tags and an optional comment ("Rated 5 of 5 · Great snow · Short lift lines"). A user can change their rating later, but never has two.

Screens: Rate resort, Resort page (rating breakdown, "Your rating"), Resort map pins.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `resort_id` | `uuid` | no | Primary key (part 1) and foreign key to `resorts` |
| `user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users` |
| `stars` | `smallint` | no | Check: between 1 and 5 |
| `tags` | `text[]` | no | Default empty. Check: only values from `('great_snow','short_lift_lines','good_for_beginners','fun_park','busy_weekends')` |
| `comment` | `text` | yes | Up to 500 characters |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

Saving or deleting a rating updates `resorts.rating_avg` and `rating_count` in the same transaction. The star breakdown on the Resort page (78 / 31 / 12 / 4 / 3) is counted on request.

## Constraints and indexes

| Name | Definition |
|---|---|
| `resort_ratings_pkey` | Primary key on `(resort_id, user_id)`: one rating per user and resort, and the index for the breakdown |
| `resort_ratings_stars_ck` | `stars between 1 and 5` |
| `resort_ratings_tags_ck` | Tags only from the fixed list |
| `resort_ratings_user_id_idx` | Index on `user_id` (foreign key, my ratings) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `resort_id` | `resorts.id` | `cascade` |
| `user_id` | `users.id` | `cascade` (and the resort average is updated) |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | Own rating | Create, change, delete |
| Other users | Stars, tags and comment with the author's public profile; blocked users are left out | Nothing |

Ratings are public by nature ("Ratings help friends pick their next resort") and need a verified email.

## Open questions

- None.
