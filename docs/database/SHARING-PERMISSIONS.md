# SHARING PERMISSIONS

Back to [entity index](ENTITIES.md)

Overview of who may see which data. Tables designed later (activities, runs, notes, photos, comments) must follow these rules. The app can only be used when logged in, so there are no anonymous readers.

## Visibility levels

| Level | Who can see it |
|---|---|
| Private | Only the owner |
| Friends | The owner and accepted [friends](entities/FRIENDSHIPS.md). Clan members who are not friends do not see it |
| Public | Every user |

- **Private is the default.** New activities use the user's default visibility setting (private unless changed). New runs and notes stay private until published.
- **Blocks win over everything.** If either person has [blocked](entities/USER-BLOCKS.md) the other, neither sees anything of the other, not even public content.
- **Sharing needs a verified email.** Until the email is verified, everything stays private.

## What uses which rule

| Data | Rule |
|---|---|
| Activities, published runs, community notes, saved routes, bucket lists | Own visibility level. A run can be published while the rest of its day stays private |
| Photos | Same visibility as the activity, run or note they belong to |
| Likes and comments | Visible to whoever can see the content. Only allowed if the owner turned reactions on |
| Tracks and location points | Same as their activity. Others never see the first and last 100 m if "Hide start and end" is on |
| Season statistics | Only the owner. Clan members see weekly totals in rankings if "Appear in clan rankings" is on |
| Live position on the buddies map | All friends or none: only friends, only while recording, only if "Show me on buddies map" is on |
| Profile | Display name, avatar, home resort and skill level for every user who is not blocked |

## Where the rules are enforced

- The **API** checks every request. There is no row-level security in PostgreSQL (conventions, D9).
- The rule is written **once**, as a database function, and every query uses it, so endpoints cannot disagree.
- **Lists** (feeds, maps, rankings) look up the viewer's friends and blocks once per request and filter with them, instead of checking every row on its own. Results are always paged.
- Block and friendship lookups go through small, indexed tables, so they stay fast as content grows. This is checked with realistic test data before release.

## Unauthorised access

| Attempt | Answer |
|---|---|
| Not logged in | Refused (except sign up, log in and email links) |
| Content the viewer may not see | Answered as "not found", so its existence is never revealed |
| Changing someone else's content | Refused |
| Sharing with an unverified email | Refused with a hint to verify the email |
| Friend request to someone who blocked you | Looks successful, nothing is stored |

Every rule gets an automated test with an owner, a friend, a stranger and a blocked user.
