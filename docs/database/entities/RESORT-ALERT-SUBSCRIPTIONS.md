# RESORT ALERT SUBSCRIPTIONS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per user and resort they want alerts for ("Notify me: Powder alert · Lift and piste closures · Avalanche level changes · Morning snow report"). Without a row the user gets no alerts for that resort.

Screens: Alerts (Notify me).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | `uuid` | no | Primary key (part 1) and foreign key to `users` |
| `resort_id` | `uuid` | no | Primary key (part 2) and foreign key to `resorts` |
| `notify_powder` | `boolean` | no | Default `true`. 20 cm or more new snow overnight |
| `notify_closures` | `boolean` | no | Default `true`. Lift and piste closures on lifts and pistes the user has used this season |
| `notify_avalanche` | `boolean` | no | Default `true`. Avalanche level goes up or down |
| `notify_morning_report` | `boolean` | no | Default `false`. Daily snow report at 07:30 |
| `created_at` | `timestamptz` | no | Default `now()` |
| `updated_at` | `timestamptz` | no | Default `now()` |

Turning all four switches off deletes the row.

## Constraints and indexes

| Name | Definition |
|---|---|
| `resort_alert_subscriptions_pkey` | Primary key on `(user_id, resort_id)` |
| `resort_alert_subscriptions_resort_id_idx` | Index on `resort_id`: who to notify for a new alert, and which resorts the import job has to fetch |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `resort_id` | `resorts.id` | `cascade` |

## Access rules

Only the user reads and writes their own subscriptions.

## Open questions

- None.
