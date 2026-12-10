# ENTITY RELATIONSHIP DIAGRAM

Back to [entity index](ENTITIES.md)

All tables of the central PostgreSQL database and how they relate. Columns are described in each table's document; the diagram only shows the relationships. `||--o{` reads "one to many", `||--o|` "one to zero or one", `|o--o{` "optional one to many".

## PostgreSQL

```mermaid
erDiagram
    %% Users, profiles and settings
    users ||--|| user_settings : has
    users ||--o{ user_identities : "signs in with"
    users ||--o{ user_sessions : "logged in on"
    users ||--o{ email_tokens : receives
    resorts |o--o{ users : "home resort of"

    %% Friendships and blocks
    users ||--o{ friendships : requests
    users ||--o{ friendships : receives
    users ||--o{ user_blocks : blocks
    users ||--o{ user_blocks : "is blocked by"

    %% Activities
    users ||--o{ activities : records
    resorts |o--o{ activities : "recorded at"
    activities ||--o{ location_points : contains
    activities ||--o{ activity_segments : "split into"

    %% Published runs and routes
    users ||--o{ published_runs : publishes
    activities ||--o{ published_runs : "taken from"
    resorts |o--o{ published_runs : "located at"
    published_runs ||--o| run_gradings : "graded by"
    published_runs ||--o{ run_likes : receives
    users ||--o{ run_likes : gives
    published_runs ||--o{ run_comments : receives
    users ||--o{ run_comments : writes
    run_comments |o--o{ run_comments : "replied to by"
    run_comments ||--o{ run_comment_likes : receives
    users ||--o{ run_comment_likes : gives
    users ||--o{ saved_routes : saves
    resorts ||--o{ saved_routes : "planned in"
    saved_routes ||--|{ saved_route_steps : "made of"

    %% Clans
    clans ||--|{ clan_members : has
    users ||--o| clan_members : "member as"
    resorts |o--o{ clans : "home resort of"
    clans ||--o{ clan_invites : sends
    users ||--o{ clan_invites : invites
    users ||--o{ clan_invites : "is invited by"
    seasons ||--o{ clan_challenges : contains
    badges |o--o{ clan_challenges : "rewarded by"
    clan_challenges ||--o{ clan_challenge_results : "results of"
    clans ||--o{ clan_challenge_results : achieves
    clan_challenges ||--o{ clan_challenge_contributions : "contributions to"
    users ||--o{ clan_challenge_contributions : contributes
    clans ||--o{ clan_challenge_contributions : collects
    badges ||--o{ user_badges : "earned as"
    users ||--o{ user_badges : earns
    clan_challenges |o--o{ user_badges : rewards
    badges ||--o{ clan_badges : "earned as"
    clans ||--o{ clan_badges : earns
    clan_challenges |o--o{ clan_badges : rewards

    %% Resorts and bucket list
    resorts ||--o{ resort_ratings : "rated in"
    users ||--o{ resort_ratings : rates
    users ||--o{ resort_pins : customises
    resorts ||--o{ resort_pins : "pinned as"
    users ||--o| bucket_lists : keeps
    bucket_lists ||--o{ bucket_list_entries : contains
    resorts ||--o{ bucket_list_entries : "listed in"
    activities |o--o{ bucket_list_entries : "ticks off"

    %% Community notes and photos
    users ||--o{ notes : writes
    resorts |o--o{ notes : "located at"
    notes ||--o{ note_upvotes : receives
    users ||--o{ note_upvotes : gives
    notes ||--o{ note_replies : receives
    users ||--o{ note_replies : writes
    users ||--o{ photos : uploads
    notes |o--o{ photos : shows
    activities |o--o{ photos : shows
    published_runs |o--o{ photos : shows

    %% Check-ins
    users ||--o| check_in_settings : configures
    users ||--o{ check_in_contacts : "alerts"
    users ||--o{ check_in_contacts : "is alerted for"
    users ||--o{ check_ins : answers
    activities |o--o{ check_ins : "asked during"

    %% Resort information
    resorts ||--o| resort_conditions : reports
    resorts ||--o{ weather_forecasts : forecasts
    resorts ||--o{ map_feature_status : "piste and lift status"
    resorts ||--o{ webcams : shows
    resorts ||--o{ resort_alerts : warns
    users ||--o{ resort_alert_subscriptions : subscribes
    resorts ||--o{ resort_alert_subscriptions : "watched by"
```

Not connected by a foreign key: `seasons` and `badges` are reference data; `activity_segments`, `published_runs`, `saved_route_steps`, `notes`, `map_feature_status` and `resort_alerts` refer to pistes and lifts in the map data (OpenSkiMap) by `map_ref`, not by a table.

## SQLite on the phone

```mermaid
erDiagram
    activities ||--o{ location_points : buffers
```

Only used until the upload is confirmed; see [device activities](entities/DEVICE-ACTIVITIES.md) and [device location points](entities/DEVICE-LOCATION-POINTS.md).

## Still to check in the review

- Every mobile and desktop mockup screen can be filled from the design (mockups are guidelines; where they differ, the design wins).
- Every endpoint of the API reference (#99) can be answered from the design.
- The team reviews all documents marked Draft in the [entity index](ENTITIES.md).
