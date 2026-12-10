# RESORT INFORMATION

Back to [entity index](ENTITIES.md)

Overview of how external resort data (snow, weather, piste status, webcams, alerts) is stored. The tables are listed in the entity index; this page explains the shared rules.

## Decision: cache, do not archive

External data is fetched by an API job from the providers and **cached** in the database. Only the latest state per resort is kept; older values are overwritten. The app always reads from the database, never from a provider directly, so provider limits and outages do not reach the user.

| Data | Table | Refreshed | Kept |
|---|---|---|---|
| Snow depth, new snow, avalanche level, open pistes and lifts (totals) | [`resort_conditions`](entities/RESORT-CONDITIONS.md) | Every 30 minutes | Latest only |
| Hourly and daily weather forecast | [`weather_forecasts`](entities/WEATHER-FORECASTS.md) | Every 3 hours | Today and the next 5 days |
| Status of each piste, lift and park | [`map_feature_status`](entities/MAP-FEATURE-STATUS.md) | Every 15 minutes | Latest only |
| Webcams | [`webcams`](entities/WEBCAMS.md) | List once a day, images are loaded from the provider | Latest only |
| Alerts (avalanche, closures, weather) | [`resort_alerts`](entities/RESORT-ALERTS.md) | Every 15 minutes | Until they end, then 1 day |

Data is only fetched for resorts that users look at or have subscribed to, not for every resort in the world.

## Raw provider responses

**Not stored.** Only the parsed values are kept. Raw responses would be large, and nothing in the app needs them. Errors during an import are written to the API log.

## Freshness

Every cached table has a `fetched_at` column, and the app shows it ("updated 07:30"). If a value is older than twice its refresh interval, the app marks it as possibly out of date instead of hiding it.

## Units

Heights and snow depths in metres, wind in metres per second (conventions, units). Temperatures are the one exception and are stored in degrees Celsius (`_c`), because no one converts them back and forth.

## Notifications

Which resort alerts a user wants to receive is stored per user and resort in [`resort_alert_subscriptions`](entities/RESORT-ALERT-SUBSCRIPTIONS.md).

## Avalanche information

The avalanche level comes from the regional avalanche warning service and is shown as received. The app does not assess avalanche danger itself (proposal, non-goals).
