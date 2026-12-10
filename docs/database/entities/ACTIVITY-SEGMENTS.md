# ACTIVITY SEGMENTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per run or lift ride within an activity. The API creates them by splitting the location points when an activity is finished ("23 runs", "22 lift rides"). Each segment knows which points it covers, which piste or lift it was matched to, its own totals and a simplified line for the map.

Screens: Day summary (list of runs), Run page ("Run 7 of 23 · Kristall · Red piste", "Lift before this run"), Run map, Compare runs, Head to head, Day replay.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 created by the API |
| `activity_id` | `uuid` | no | Foreign key to `activities` |
| `seq` | `integer` | no | Position in the day, from 1 |
| `kind` | `text` | no | Check: `kind in ('run','lift')` |
| `run_number` | `integer` | yes | Number among the runs of the day ("Run 7 of 23"). Set only for runs |
| `first_point_seq` | `integer` | no | First location point of the segment |
| `last_point_seq` | `integer` | no | Last location point of the segment. Check: not before `first_point_seq` |
| `started_at` | `timestamptz` | no | Time of the first point |
| `ended_at` | `timestamptz` | no | Time of the last point |
| `map_ref` | `text` | yes | Id of the matched piste or lift in the map data (OpenSkiMap). `null` if nothing matched, for example off-piste |
| `name` | `text` | yes | Name of the piste or lift at the time of the match ("Kristall", "Gletscherjet 1") |
| `difficulty` | `text` | yes | Runs only. Check: `in ('green','blue','red','black','ski_route','off_piste')` |
| `lift_type` | `text` | yes | Lifts only. Check: `in ('gondola','cable_car','chair_lift','drag_lift','magic_carpet','other')` |
| `distance_m` | `double precision` | no | Distance of the segment |
| `vertical_m` | `double precision` | no | Metres descended (runs) or climbed (lifts), always positive |
| `duration_s` | `integer` | no | Time from first to last point |
| `top_speed_mps` | `real` | no | Fastest plausible speed in the segment |
| `avg_speed_mps` | `real` | no | Average speed |
| `track` | `geometry(LineString, 4326)` | no | Simplified line for drawing and spatial queries (conventions, D6) |
| `created_at` | `timestamptz` | no | Default `now()` |

Name and difficulty are stored as a copy from the map data, so an old ski day still shows the piste as it was even if the map data changes later.

## Recalculation

When the API recalculates an activity (new algorithm, see `activities.summary_version`), it deletes the activity's segments and creates new ones in one transaction. Published runs (#88) must therefore not depend on a segment row staying the same; #88 decides how a published run keeps its own copy.

## Constraints and indexes

| Name | Definition |
|---|---|
| `activity_segments_pkey` | Primary key on `id` |
| `activity_segments_activity_id_seq_uq` | Unique on `(activity_id, seq)`. Also the index for the foreign key: all segments of a day in order |
| `activity_segments_kind_ck` | `kind in ('run','lift')` |
| `activity_segments_kind_fields_ck` | Runs have a `run_number` and no `lift_type`; lifts have no `run_number` and no `difficulty` |
| `activity_segments_difficulty_ck` | Allowed difficulty values |
| `activity_segments_lift_type_ck` | Allowed lift types |
| `activity_segments_points_ck` | `last_point_seq >= first_point_seq` |
| `activity_segments_map_ref_idx` | Index on `map_ref`: all runs on one piste, for Compare runs and piste statistics |
| `activity_segments_track_gix` | Spatial (GiST) index on `track`: runs near a place, on the resort map |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `activity_id` | `activities.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The owner | All segments of own activities | Nothing. Only the API creates segments |
| Others | Segments of activities visible to them (see [sharing permissions](../SHARING-PERMISSIONS.md)), with the line cut at the first and last 100 m if the owner has "Hide start and end" on | Nothing |

## Open questions

- [`CONVENTIONS.md`](../CONVENTIONS.md) (keys and ids) says the phone creates ids for segments. In this design the API creates segments, because its split is the authoritative one (proposal, section 5.4) and the phone only shows live numbers. The conventions sentence should be changed to "activities" only.
