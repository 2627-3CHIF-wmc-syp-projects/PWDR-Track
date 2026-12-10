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

## Planned areas

| Area | Issue | Status |
|---|---|---|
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
