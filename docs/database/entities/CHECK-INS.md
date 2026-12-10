# CHECK-INS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per time the app asked "Are you OK?": when it asked, how the user answered, and, only when it turned into an alert, the last known position. Contacts see the state ("Thanks, you're checked in", "Sara R missed a check-in at 12:07").

The phone decides when to ask (no movement for `ask_after_s` while recording) and creates the row. The server turns a check-in into `'missed'` when `answer_due_at` passes without an answer, so a missed check-in is detected even if the phone has no reception or is broken.

Screens: Lock screen, Check-in actions, Checked in, In-app check-in, Missed check-in.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 created by the phone |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `activity_id` | `uuid` | yes | Foreign key to `activities` being recorded |
| `asked_at` | `timestamptz` | no | When the question was shown |
| `answer_due_at` | `timestamptz` | no | `asked_at` + `answer_within_s`. Moved by "Remind me in 15 min" |
| `state` | `text` | no | Default `'pending'`. Check: `state in ('pending','ok','need_help','missed')` |
| `answered_at` | `timestamptz` | yes | When the user answered |
| `place_label` | `text` | yes | "near Kristall" |
| `lat` | `double precision` | yes | Last position. Only stored for `'need_help'` and `'missed'`, and only if `is_location_shared` is on |
| `lon` | `double precision` | yes | As `lat` |
| `battery_pct` | `smallint` | yes | Battery level when asked (0 to 100), shown to contacts in an alert |
| `last_speed_mps` | `real` | yes | Last speed, shown to contacts in an alert |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

If the phone is offline when asked, the server does not know about the check-in yet; the phone sends it with the next upload. The server only detects a missed check-in it has received. This limit is shown in the app.

## How long check-ins are kept

**7 days.** A daily job deletes check-ins whose `asked_at` is older than 7 days. They exist for safety in the moment, not as a history, and they can contain a position.

## Constraints and indexes

| Name | Definition |
|---|---|
| `check_ins_pkey` | Primary key on `id` |
| `check_ins_state_ck` | Allowed states |
| `check_ins_position_ck` | `lat` and `lon` are only set when `state in ('need_help','missed')` |
| `check_ins_battery_ck` | `battery_pct` is `null` or between 0 and 100 |
| `check_ins_user_id_asked_at_idx` | Index on `(user_id, asked_at desc)`: latest check-in of a user |
| `check_ins_pending_due_idx` | Partial index on `answer_due_at` where `state = 'pending'`: job that marks missed check-ins |
| `check_ins_activity_id_idx` | Index on `activity_id` (foreign key) |
| `check_ins_asked_at_idx` | Index on `asked_at` (7-day cleanup) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `activity_id` | `activities.id` | `set null` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | Own check-ins | Create, answer (`ok`, `need_help`), snooze |
| Contacts ([`check_in_contacts`](CHECK-IN-CONTACTS.md)) | The latest check-in of the user: state and time; position, battery and speed only for `'need_help'` and `'missed'` | Nothing |
| Everyone else | Nothing | Nothing |
| System (API job) | All | Set `'missed'` and send alerts |

## Open questions

- None.
