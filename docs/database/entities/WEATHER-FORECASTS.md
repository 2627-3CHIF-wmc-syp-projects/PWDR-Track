# WEATHER FORECASTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per resort and forecast period: hourly values for today ("10:00 −5° · 12:00 −3°") and daily values for the next days ("Tue 20 cm · −11° to −6°"). Cached from a weather provider (see [resort information](../RESORT-INFORMATION.md)). Each fetch replaces all rows of the resort.

Screens: Resort info (now and today), Weather (Today, 5 days, Snow).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `resort_id` | `uuid` | no | Primary key (part 1) and foreign key to `resorts` |
| `granularity` | `text` | no | Primary key (part 2). Check: `in ('hour','day')` |
| `starts_at` | `timestamptz` | no | Primary key (part 3). Start of the hour or day |
| `condition` | `text` | no | Check: `in ('sunny','partly_cloudy','cloudy','fog','snow','rain','storm')` |
| `temp_c` | `real` | yes | Temperature (hourly) |
| `temp_min_c` | `real` | yes | Minimum (daily) |
| `temp_max_c` | `real` | yes | Maximum (daily) |
| `new_snow_m` | `real` | yes | Expected new snow in the period |
| `wind_mps` | `real` | yes | Wind speed |
| `freezing_level_m` | `integer` | yes | Freezing level |
| `fetched_at` | `timestamptz` | no | When the job fetched it |

## Constraints and indexes

| Name | Definition |
|---|---|
| `weather_forecasts_pkey` | Primary key on `(resort_id, granularity, starts_at)`. Covers every read |
| `weather_forecasts_granularity_ck` | Allowed values |
| `weather_forecasts_condition_ck` | Allowed values |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `resort_id` | `resorts.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Every user | All columns | Nothing |
| Import job | All | Replace the rows of a resort |

## Open questions

- None.
