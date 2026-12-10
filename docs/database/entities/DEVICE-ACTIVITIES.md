# DEVICE ACTIVITIES (SQLITE)

Back to [entity index](../ENTITIES.md)

## Purpose

Table `activities` in the **SQLite database on the phone**. One row per recording that is not yet completely on the server. It lets a recording survive no reception, app restarts and crashes (proposal, section 5.3).

A row is deleted as soon as the server has the activity with every point and has confirmed Finish. SQLite is a buffer, not a second copy of the user's history.

Screens: Record ("Ready to record", recording, paused), Save activity.

## Columns

SQLite has no `uuid`, `boolean` or time types, so ids are text, booleans are `0`/`1` and times are integer milliseconds since the Unix epoch (conventions, time).

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `text` | no | Primary key. The UUID v7 created at the start; the same id is used on the server |
| `user_id` | `text` | no | The logged-in user who recorded it, so a recording is never uploaded to another account |
| `resort_id` | `text` | yes | Resort detected at the start |
| `title` | `text` | yes | Set on the Save activity screen |
| `visibility` | `text` | no | Copied from the cached `default_visibility` at the start, changeable on the Save activity screen |
| `time_zone` | `text` | no | IANA time zone of the phone at the start |
| `status` | `text` | no | `'recording'`, `'paused'` or `'finished'` (the user tapped Finish and saved) |
| `started_at` | `integer` | no | Milliseconds since epoch |
| `ended_at` | `integer` | yes | Set on Finish |
| `last_seq` | `integer` | no | Default `0`. Highest `seq` written so far; the next point gets `last_seq + 1` |
| `confirmed_seq` | `integer` | no | Default `0`. Highest `seq` the server has confirmed |
| `is_created_on_server` | `integer` | no | Default `0`. `1` once the server has the activity row |
| `is_finish_confirmed` | `integer` | no | Default `0`. `1` once the server has accepted Finish |

The row is deleted when `is_finish_confirmed = 1` and `confirmed_seq = last_seq`.

## Upload steps

The app runs these steps whenever there is a connection, in this order, and repeats them until nothing is left:

1. `is_created_on_server = 0` → create the activity on the server, then set it to `1`.
2. Points above `confirmed_seq` → upload them in batches (see [`device_location_points`](DEVICE-LOCATION-POINTS.md)).
3. `status = 'finished'` and `is_finish_confirmed = 0` → send Finish with `ended_at` and `last_seq`, then set it to `1`.
4. Everything confirmed → delete the row.

Every step can be repeated safely, because the server ignores what it already has.

## Constraints and indexes

| Name | Definition |
|---|---|
| Primary key | `id` |
| Check | `status in ('recording','paused','finished')` |
| Check | `confirmed_seq <= last_seq` |

The table holds a few rows at most, so no further indexes.

## Access rules

Only the app on this phone reads and writes it. On log out the app first tries to finish uploading; rows that are still left are kept and uploaded after the same user logs in again, never for a different user.

## Open questions

- None.
