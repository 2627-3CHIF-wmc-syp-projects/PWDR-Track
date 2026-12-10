# DATABASE ENTITIES

This is the index of all tables in the central PostgreSQL database. Each table has its own document in [`entities/`](entities/). All documents follow [`CONVENTIONS.md`](CONVENTIONS.md).

Status values: **Draft** (written, not reviewed yet), **Reviewed** (accepted by the team, see #94), **Planned** (no document yet).

## Users, profiles and settings (#84)

| Table | Purpose | Status |
|---|---|---|
| [`users`](entities/USERS.md) | One row per account: login email, verification, password hash and public profile (display name, avatar, home resort, skill level) | Reviewed |
| [`user_identities`](entities/USER-IDENTITIES.md) | Google and Microsoft sign-in accounts linked to a user | Reviewed |
| [`user_settings`](entities/USER-SETTINGS.md) | Privacy, notification and app settings, one row per user | Reviewed |
| [`user_sessions`](entities/USER-SESSIONS.md) | Logged-in devices with their hashed refresh token and push token | Reviewed |
| [`email_tokens`](entities/EMAIL-TOKENS.md) | One-time email links for verifying the email and resetting the password | Reviewed |

## Planned areas

| Area | Issue | Status |
|---|---|---|
| Friendships, blocked users and sharing permissions | #85 | Planned |
| Activities, segments and location points | #86 | Planned |
| Season statistics | #87 | Planned |
| Freeride runs | #88 | Planned |
| Clans | #89 | Planned |
| Resorts and bucket list | #90 | Planned |
| Community notes and photos | #91 | Planned |
| "I am OK" check-ins | #92 | Planned |
| Resort information | #93 | Planned |

The entity relationship diagram for all tables is created in #94.

## Entity document template

Every file in `entities/` uses the same sections:

1. **Purpose**: what one row means and which screens use it
2. **Columns**: the standard column table from the conventions
3. **Constraints and indexes**: named as `<table>_<columns>_<kind>`
4. **Relationships**: foreign keys and what happens on delete
5. **Access rules**: who may read and write rows (the API enforces them)
6. **Open questions**: points for the team review
