# DEVICE LOCATION POINTS (SQLITE)

Back to [entity index](../ENTITIES.md)

## Purpose

Table `location_points` in the **SQLite database on the phone**. The background location task writes every GPS fix here first, in its own transaction, before anything else happens with it. Points are deleted only after the server has confirmed them (proposal, section 5.1).

Screens: none directly. The live numbers while recording are calculated from these points.

## Columns

Same meaning as the server table [`location_points`](LOCATION-POINTS.md), with SQLite types.

| Column | Type | Null | Notes |
|---|---|---|---|
| `activity_id` | `text` | no | Primary key (part 1), refers to the device `activities` table |
| `seq` | `integer` | no | Primary key (part 2). `last_seq + 1` of the activity, written in the same transaction as the point |
| `recorded_at` | `integer` | no | Milliseconds since epoch |
| `lat` | `real` | no | Latitude |
| `lon` | `real` | no | Longitude |
| `alt_m` | `real` | yes | Altitude |
| `accuracy_m` | `real` | yes | Horizontal accuracy |
| `alt_accuracy_m` | `real` | yes | Vertical accuracy |
| `speed_mps` | `real` | yes | Speed |

There is no upload status per point. Everything above the activity's `confirmed_seq` still has to be uploaded, everything up to it has already been deleted.

## Upload

1. Read up to 500 points above `confirmed_seq` in `seq` order.
2. Send them to the server.
3. The server answers with the highest `seq` it has without gaps.
4. In one transaction: delete points up to that `seq` and set `confirmed_seq` on the activity.

If the app is closed or the connection breaks between 2 and 4, the same batch is sent again on the next attempt and the server ignores the points it already has.

## Constraints and indexes

| Name | Definition |
|---|---|
| Primary key | `(activity_id, seq)`. Covers reading points in order and deleting confirmed ones |
| Foreign key | `activity_id` → device `activities.id`, `on delete cascade` |

## Access rules

Only the app on this phone reads and writes it.

## Open questions

- None.
