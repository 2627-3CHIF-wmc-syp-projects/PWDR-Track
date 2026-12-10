# CHECK-IN CONTACTS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per person who is alerted when the user misses a check-in or taps "I need help" ("Who gets alerted: Powder Hounds · Mia K · Jonas B"). Contacts must be the user's accepted friends or members of their clan. The "whole clan" switch in the app adds or removes all current clan members at once.

Screens: Safety check-ins (Who gets alerted).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `user_id` | `uuid` | no | Primary key (part 1) and foreign key to `users`. The person who checks in |
| `contact_user_id` | `uuid` | no | Primary key (part 2) and foreign key to `users`. The person who is alerted |
| `created_at` | `timestamptz` | no | Default `now()` |

When a friendship ends, a clan member leaves or either person blocks the other, the API removes the matching contact row in the same transaction.

## Constraints and indexes

| Name | Definition |
|---|---|
| `check_in_contacts_pkey` | Primary key on `(user_id, contact_user_id)` |
| `check_in_contacts_not_self_ck` | `user_id <> contact_user_id` |
| `check_in_contacts_contact_user_id_idx` | Index on `contact_user_id`: whose check-ins I may see |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |
| `contact_user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | Own contacts | Add (friends or clan members only), remove |
| The contact | That they are a contact of this user | Remove themselves |

## Open questions

- None.
