# SEASON STATISTICS

Back to [entity index](ENTITIES.md)

Overview of every number on the season dashboard, the profile and the activity summary, and whether it is stored or calculated.

## Decision

**Season numbers are calculated on request, nothing is cached.** They are sums and averages over the user's [`activities`](entities/ACTIVITIES.md) of one [season](entities/SEASONS.md). An active skier has at most around 100 activities per season, and the index on user and ski day finds them directly, so each dashboard request reads only a few rows.

Day numbers are stored on the activity and run numbers on the [segment](entities/ACTIVITY-SEGMENTS.md) (decided in #86), so season numbers never have to touch location points.

If measurements later show the dashboard is slow, the first step is one cached row per user and season, rebuilt when an activity is finished, changed or deleted. Not before.

## Every number

| Screen | Number | Source |
|---|---|---|
| Season | Distance, vertical, runs, ski days | Calculated: sums over activities of the season. Ski days = number of different `skied_on` dates |
| Season | Average per ski day (distance, vertical, runs) | Calculated: season sums divided by ski days |
| Season | Last day | Calculated: newest activity |
| Season · trends | Distance by week | Calculated: sums grouped by week of `skied_on` |
| Season · trends | Ski days by month | Calculated: grouped by month |
| Season · trends | Season bests (most vertical, longest day, most runs) | Calculated: the activity with the highest value |
| Week | Distance, vertical, runs, ski days, distance by day | Calculated: same sums for the current week |
| Week | Change vs. average ski week | Calculated: this week compared with the average of all weeks of the season with at least one ski day |
| Day | Today's numbers | Stored on the activity |
| Ski days | List of days with distance, vertical, runs | Stored on each activity |
| Averages | Per ski day (distance, vertical, runs, moving time) | Calculated from activity totals |
| Averages | Per run (length, drop, time) | Calculated from segment totals of the season |
| Averages | Compared with last season | Calculated: the same numbers for the previous season |
| Profile | Vertical, ski days, distance, runs of the season | Calculated: same as Season |
| Activity summary | Distance, vertical, runs, lift rides, moving time, top speed | Stored on the activity |
| Activity summary | Per run: distance, drop, duration, speed | Stored on the segment |
| Run page | Speed along the run | Calculated from location points when opened |

Top speed is shown in bests and on the activity, but it is never used for rankings (proposal, non-goals).

## Which activities count

Only activities with status `'finished'` count. Activities that are still recording or processing are left out until their totals exist.
