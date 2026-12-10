# DATABASE ENTITIES

This is the index of all tables in the central PostgreSQL database. Each table has its own document in [`entities/`](entities/). All documents follow [`CONVENTIONS.md`](CONVENTIONS.md).

> **Database design and issues outweigh mockups.** The mockups in `docs/mock/` are visual guidelines for implementation only. Where a mockup shows different data, options or behaviour than these documents or the GitHub issues, the documents and issues are right and the screen is built to match them.

Status values: **Draft** (written, not reviewed yet), **Reviewed** (accepted by the team, see #94), **Planned** (no document yet).

## Users, profiles and settings (#84)

| Table | Purpose | Status |
|---|---|---|
| [`users`](entities/USERS.md) | One row per account: login email, verification, password hash and public profile (display name, avatar, home resort, skill level) | Reviewed |
| [`user_identities`](entities/USER-IDENTITIES.md) | Google and Microsoft sign-in accounts linked to a user | Reviewed |
| [`user_settings`](entities/USER-SETTINGS.md) | Privacy, notification and app settings, one row per user | Reviewed |
| [`user_sessions`](entities/USER-SESSIONS.md) | Logged-in devices with their hashed refresh token and push token | Reviewed |
| [`email_tokens`](entities/EMAIL-TOKENS.md) | One-time email links for verifying the email and resetting the password | Reviewed |

## Friendships and sharing permissions (#85)

| Table | Purpose | Status |
|---|---|---|
| [`friendships`](entities/FRIENDSHIPS.md) | Friend requests and accepted friendships, one row per pair | Reviewed |
| [`user_blocks`](entities/USER-BLOCKS.md) | Users someone has blocked; hides both from each other | Reviewed |

Who may see what is summarised in [`SHARING-PERMISSIONS.md`](SHARING-PERMISSIONS.md).

## Activities and location points (#86)

| Table | Purpose | Status |
|---|---|---|
| [`activities`](entities/ACTIVITIES.md) | One recording (usually a ski day) with its status, visibility and stored day totals | Draft |
| [`location_points`](entities/LOCATION-POINTS.md) | Raw GPS fixes, the source of truth for every calculation | Draft |
| [`activity_segments`](entities/ACTIVITY-SEGMENTS.md) | Runs and lift rides of a day with their totals, piste or lift and map line | Draft |

On the phone (SQLite), used only until the upload is confirmed:

| Table | Purpose | Status |
|---|---|---|
| [`activities` (device)](entities/DEVICE-ACTIVITIES.md) | Recordings not yet completely on the server, with their upload progress | Draft |
| [`location_points` (device)](entities/DEVICE-LOCATION-POINTS.md) | GPS fixes waiting for upload | Draft |

## Season statistics (#87)

| Table | Purpose | Status |
|---|---|---|
| [`seasons`](entities/SEASONS.md) | Date range of each ski season | Draft |

Every number on the dashboard and whether it is stored or calculated: [`SEASON-STATISTICS.md`](SEASON-STATISTICS.md).

## Published runs and routes (#88)

| Table | Purpose | Status |
|---|---|---|
| [`published_runs`](entities/PUBLISHED-RUNS.md) | Runs a user published, with their own line, numbers and visibility | Draft |
| [`run_gradings`](entities/RUN-GRADINGS.md) | Off-piste grading of a freeride run | Draft |
| [`run_likes`](entities/RUN-LIKES.md) | Likes on published runs | Draft |
| [`run_comments`](entities/RUN-COMMENTS.md) | Comments and replies on published runs | Draft |
| [`run_comment_likes`](entities/RUN-COMMENT-LIKES.md) | Likes on comments | Draft |
| [`saved_routes`](entities/SAVED-ROUTES.md) | Routes saved from the route planner | Draft |
| [`saved_route_steps`](entities/SAVED-ROUTE-STEPS.md) | Lifts and runs of a saved route, in order | Draft |

## Clans (#89)

| Table | Purpose | Status |
|---|---|---|
| [`clans`](entities/CLANS.md) | Groups of up to 10 people | Draft |
| [`clan_members`](entities/CLAN-MEMBERS.md) | Members and roles; one clan per user, 10-member limit | Draft |
| [`clan_invites`](entities/CLAN-INVITES.md) | Invitations to a clan and their status | Draft |
| [`clan_challenges`](entities/CLAN-CHALLENGES.md) | Weekly and season challenges, clan goal or clan vs clan | Draft |
| [`clan_challenge_results`](entities/CLAN-CHALLENGE-RESULTS.md) | Clans taking part in a challenge and their final result | Draft |
| [`clan_challenge_contributions`](entities/CLAN-CHALLENGE-CONTRIBUTIONS.md) | Each member's final contribution to a challenge | Draft |
| [`badges`](entities/BADGES.md) | Catalogue of user and clan badges | Draft |
| [`user_badges`](entities/USER-BADGES.md) | Badges a user has earned | Draft |
| [`clan_badges`](entities/CLAN-BADGES.md) | Badges a clan has earned | Draft |

## Resorts and bucket list (#90)

| Table | Purpose | Status |
|---|---|---|
| [`resorts`](entities/RESORTS.md) | Ski resorts imported from OpenSkiMap | Draft |
| [`resort_ratings`](entities/RESORT-RATINGS.md) | One rating per user and resort | Draft |
| [`resort_pins`](entities/RESORT-PINS.md) | Custom map pins per user and resort | Draft |
| [`bucket_lists`](entities/BUCKET-LISTS.md) | One bucket list per user with its visibility | Draft |
| [`bucket_list_entries`](entities/BUCKET-LIST-ENTRIES.md) | Resorts on a bucket list and whether they are ticked off | Draft |

## Community notes and photos (#91)

| Table | Purpose | Status |
|---|---|---|
| [`notes`](entities/NOTES.md) | Tips, run notes and condition notes pinned to the map | Draft |
| [`note_upvotes`](entities/NOTE-UPVOTES.md) | One upvote per user and note | Draft |
| [`note_replies`](entities/NOTE-REPLIES.md) | Replies to notes | Draft |
| [`photos`](entities/PHOTOS.md) | Uploaded photos of notes, activities and runs; files live in storage | Draft |

## "I am OK" check-ins (#92)

| Table | Purpose | Status |
|---|---|---|
| [`check_in_settings`](entities/CHECK-IN-SETTINGS.md) | On or off, timing and location sharing | Draft |
| [`check_in_contacts`](entities/CHECK-IN-CONTACTS.md) | Who is alerted | Draft |
| [`check_ins`](entities/CHECK-INS.md) | Each "Are you OK?" and its answer, kept 7 days | Draft |

## Resort information (#93)

| Table | Purpose | Status |
|---|---|---|
| [`resort_conditions`](entities/RESORT-CONDITIONS.md) | Latest snow, avalanche and open piste and lift totals | Draft |
| [`weather_forecasts`](entities/WEATHER-FORECASTS.md) | Hourly and daily forecast per resort | Draft |
| [`map_feature_status`](entities/MAP-FEATURE-STATUS.md) | Live status of each piste, lift and park | Draft |
| [`webcams`](entities/WEBCAMS.md) | Webcam links per resort | Draft |
| [`resort_alerts`](entities/RESORT-ALERTS.md) | Avalanche, closure and weather alerts | Draft |
| [`resort_alert_subscriptions`](entities/RESORT-ALERT-SUBSCRIPTIONS.md) | Which alerts a user wants for which resort | Draft |

How external data is cached and for how long: [`RESORT-INFORMATION.md`](RESORT-INFORMATION.md).

## Entity relationship diagram (#94)

All tables and their relationships: [`ERD.md`](ERD.md).

## Entity document template

Every file in `entities/` uses the same sections:

1. **Purpose**: what one row means and which screens use it
2. **Columns**: the standard column table from the conventions
3. **Constraints and indexes**: named as `<table>_<columns>_<kind>`
4. **Relationships**: foreign keys and what happens on delete
5. **Access rules**: who may read and write rows (the API enforces them)
6. **Open questions**: points for the team review
