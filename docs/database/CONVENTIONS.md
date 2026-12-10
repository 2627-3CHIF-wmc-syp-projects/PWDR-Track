# DATABASE CONVENTIONS

These rules apply to the central PostgreSQL database and, where it makes sense, to the SQLite database on the device. They exist so that all area documents use the same words and types.

## Overview of decisions

| # | Topic | Proposed decision |
|---|---|---|
| D1 | Naming | `snake_case`, plural table names, `id` as primary key, `<singular>_id` as foreign key |
| D2 | PostGIS | Use it |
| D3 | Keys | `uuid` (version 7), created by the client when the client creates the row. Location points use `(activity_id, seq)` |
| D4 | Time | `timestamptz` in UTC. Activities also store their IANA time zone |
| D5 | Units and coordinates | SI units (metres, seconds, metres per second). WGS 84 latitude and longitude |
| D6 | Track geometry | Points as rows (source of truth) **and** a simplified line per run for display |
| D7 | Enums | `text` with a `CHECK` constraint |
| D8 | Deletion | Hard delete. Deleting an account deletes everything the person owns |
| D9 | Row-level security | Not at the start. The API enforces access, the database design must make that easy |

## Naming

- Tables and columns use `snake_case`. No quoted or mixed-case identifiers.
- Table names are plural nouns: `users`, `activities`, `clan_members`.
- Join tables are named after the two things they join, in the order of the main one: `clan_members`, `bucket_list_entries`, `note_upvotes`.
- The primary key is always called `id` (except for join tables, which use a composite key of their two foreign keys).
- A foreign key is `<singular table>_id`: `user_id`, `activity_id`. If a table has two foreign keys to the same table, the column says the role: `requester_id`, `addressee_id`.
- Booleans start with `is_`, `has_`, `show_` or another verb: `is_active`, `show_in_rankings`. No negative names (`is_not_x`).
- Timestamps end in `_at` (`created_at`), dates end in `_on` (`starts_on`).
- Columns with a unit end in the unit: `distance_m`, `duration_s`, `top_speed_mps`, `alt_m`.
- Every table has `created_at timestamptz not null default now()`. Tables whose rows change also have `updated_at`.
- Constraints and indexes are named explicitly: `<table>_<columns>_<kind>`, for example `friendships_pair_uq`, `activities_user_id_started_at_idx`.

## PostGIS

Use PostGIS as a strength of PostgreSQL as described in the proposal (section 5.3). It gives us proper geometry types and spatial indexes for "resorts near me", matching runs to pistes and drawing lines on the map.

## Keys and ids

Every primary key is a `uuid`, generated as **UUID version 7** (time-ordered, so inserts stay fast).

- The mobile app creates ids for everything it creates offline (activities, segments). The server accepts the client id. Because a UUID is unique without asking the server, the same id is used on the device and in PostgreSQL, and a repeated upload cannot create a second row (`INSERT ... ON CONFLICT (id) DO NOTHING`).
- Rows created by the server (users, friendships, clans, ...) also get a UUID v7 so there is one key type everywhere.
- **Exception: location points.** There are millions of them, so they use the composite key `(activity_id, seq)`. `seq` is a number counted up by the device (1, 2, 3, ...). This gives ordering, a small key and an upload that can safely be repeated or continued.

## Time

- All instants are `timestamptz` and stored in UTC. The API sends ISO 8601 strings with `Z`.
- The device stores instants as integer milliseconds since the Unix epoch in SQLite (SQLite has no time type) and converts on upload.
- An activity also stores the IANA time zone name (`Europe/Vienna`) of the place where it was recorded. The "ski day" and "Sat 14 Feb" shown in the app are computed from that zone, not from the phone's current zone and not from the server's.
- Calendar dates without a time (for example the start of a season) are `date`.

## Units and coordinates

- Distances and heights in **metres** (`_m`), durations in **seconds** (`_s`), speeds in **metres per second** (`_mps`). GPS delivers metres per second, so no conversion is needed on the raw data. The app converts to km and km/h for display.
- Counts are plain `integer`.
- Coordinates are WGS 84 (SRID 4326), longitude first in PostGIS (`ST_MakePoint(lon, lat)`).
- Altitude is metres above sea level as reported by the device (`alt_m`). Vertical metres of a day are calculated by the API from the altitude of the points, not taken from a single column.

## Track geometry

The raw points are needed for the day replay (time and speed along the line) and for recalculating summaries when the algorithm improves. A line is needed for drawing the map and for spatial queries.

| What | Where | Why |
|---|---|---|
| Raw points | `location_points` (one row per fix, plain `double precision` latitude and longitude) | Source of truth. No geometry column here, to keep the biggest table small. |
| Simplified line | `activity_segments.track` as `geometry(LineString, 4326)` | Fast to draw, spatially indexable, built by the API when an activity is finished. |

Raw points can be turned into geometry on demand with `ST_MakePoint`.

## Enums

`text` columns with a `CHECK` constraint, values in lowercase `snake_case`, for example `visibility text not null default 'private' check (visibility in ('private','friends','public'))`. The same values are written as a TypeScript union type in the shared package (#56).

## D8 Deletion

**hard delete, no `deleted_at` columns.** The privacy settings screen has a **Delete account** button, and the app promises control over location data. A soft-deleted row would still be personal data.

| What is deleted | What happens |
|---|---|
| A user account | Everything owned by that user is deleted with it (`on delete cascade`): profile, settings, activities and points, runs, notes, photos, check-ins, friendships, blocks, likes, upvotes and comments written by the user |
| An activity | Its points, segments and everything that hangs off them (published runs, likes, comments) are deleted |
| A clan member leaves or is removed | Their membership ends. Past challenge results stay as totals without a link to private activities |
| The last member or the owner leaves a clan | If members remain, ownership goes to the member who joined first. If none remain, the clan is deleted |

Foreign keys that point at **owned content** use `on delete cascade`. Foreign keys that point at **shared reference data** (resorts) use `on delete set null` or `restrict`.

A community note should not survive the deletion of the user account.

## Row-level security

The backend checks permissions on every protected request (proposal, section 5.4). PostgreSQL row-level security is not planned at this moment.

## Standard column table format

Every area document describes its tables like this:

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key |

`Null` is `no` unless a column says otherwise. Defaults and checks are written in the notes.
