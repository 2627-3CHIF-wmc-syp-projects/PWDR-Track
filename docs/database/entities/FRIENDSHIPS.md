# FRIENDSHIPS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per pair of users who are friends or where one has sent the other a friend request. A request and the friendship it turns into are the same row: accepting changes `status` from `'pending'` to `'accepted'`.

One row per pair (not two rows, one per direction) means a friendship cannot be half-deleted and "are A and B friends?" is a single lookup.

Screens: Profile ("Friends · 12 friends · 2 requests"), friend list and requests, Ski buddies map, every place that checks `friends` visibility (see [sharing permissions](../SHARING-PERMISSIONS.md)).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `requester_id` | `uuid` | no | Foreign key to `users`. The person who sent the request |
| `addressee_id` | `uuid` | no | Foreign key to `users`. The person who received it |
| `status` | `text` | no | Default `'pending'`. Check: `status in ('pending','accepted')` |
| `accepted_at` | `timestamptz` | yes | Set when the addressee accepts. Check: set exactly when `status = 'accepted'` |
| `created_at` | `timestamptz` | no | Default `now()` (= time of the request) |
| `updated_at` | `timestamptz` | no | Default `now()` |

There is no `'declined'` or `'removed'` status (conventions, D8):

| Action | What happens to the row |
|---|---|
| Send a request | Insert with `status = 'pending'` |
| Accept | `status = 'accepted'`, `accepted_at = now()`. Only the addressee can do this |
| Decline, or requester withdraws | Delete |
| Unfriend (either side) | Delete |
| Block (either side, see [`user_blocks`](USER-BLOCKS.md)) | Delete |

If B sends a request to A while A's request to B is still pending, the API accepts A's request instead of inserting a second row (the unique pair index would refuse it anyway).

There is no maximum number of friends.

### Ski buddies map

Sharing my position on the Ski buddies map is **all friends or none**: one switch, `user_settings.show_on_buddies_map` (Privacy settings, default off). There is no per-friend switch, even though the mockup shows one per friend (see the note on mockups in the [entity index](../ENTITIES.md)).

A friend sees my live position only if all of these are true:

1. The friendship is `'accepted'` and neither of us has blocked the other.
2. My `user_settings.show_on_buddies_map` is on.
3. I am recording right now (an unfinished activity, #86). The position is the newest location point of that activity.

The Ski buddies sheet lists exactly the friends for whom these rules are true.

## Constraints and indexes

| Name | Definition |
|---|---|
| `friendships_pkey` | Primary key on `id` |
| `friendships_pair_uq` | Unique index on `(least(requester_id, addressee_id), greatest(requester_id, addressee_id))`: at most one row per pair, in either direction |
| `friendships_not_self_ck` | `check (requester_id <> addressee_id)` |
| `friendships_status_ck` | `check (status in ('pending','accepted'))` |
| `friendships_accepted_at_ck` | `check ((status = 'accepted') = (accepted_at is not null))` |
| `friendships_requester_id_idx` | Index on `requester_id` (my friends, my sent requests) |
| `friendships_addressee_id_status_idx` | Index on `(addressee_id, status)` (my friends, "2 requests" waiting for me) |

Listing all friends of a user reads both indexes: `where requester_id = $me or addressee_id = $me` and `status = 'accepted'`.

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `requester_id` | `users.id` | `cascade` |
| `addressee_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Requester | The row | Insert (send), delete (withdraw or unfriend) |
| Addressee | The row | Update to `'accepted'`, delete (decline or unfriend) |
| Everyone else | Nothing. A user's friend list is not shown to other people, only the count on the own profile | Nothing |

The API refuses to send a request when:

- either user has blocked the other (it answers like a normal sent request, so the blocked person does not learn about the block)
- the requester's email is not verified (see [`users`](USERS.md))
- the requester has sent too many requests in the last hour (rate limit)

## Open questions

- None.
