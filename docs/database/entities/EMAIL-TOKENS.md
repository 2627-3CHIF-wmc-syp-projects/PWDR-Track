# EMAIL TOKENS

Back to [entity index](../ENTITIES.md)

## Purpose

One row per link the API sends by email:

- **Verify email**: sent after sign up and after an email change. Sharing is only allowed once the email is verified (see [`users`](USERS.md)).
- **Reset password**: sent from "Forgot password?" on the Log in screen.

Both links work the same way (random token, hashed, short lifetime, used once), so they share one table with a `purpose` column.

Screens: Sign up, Log in ("Forgot password?"), Account (change email, resend verification link).

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `purpose` | `text` | no | Check: `purpose in ('verify_email','reset_password')` |
| `email` | `text` | no | The address the link was sent to, lowercase. A verification only counts if this still equals `users.email`, so an old link cannot verify a changed address |
| `token_hash` | `bytea` | no | SHA-256 of the token in the email link. Unique. The token itself is never stored |
| `expires_at` | `timestamptz` | no | `verify_email`: `created_at` + 24 hours. `reset_password`: `created_at` + 1 hour |
| `created_at` | `timestamptz` | no | Default `now()` |

There is no `used_at` column: a token is deleted as soon as it is used. A daily job deletes expired rows.

## Rules

- **One open link per purpose.** Requesting a new link deletes the old one for the same user and purpose (enforced by `email_tokens_user_id_purpose_uq`).
- **Verify email:** sets `users.email_verified_at = now()`, then deletes the token.
- **Reset password:** sets the new password hash, deletes the token and all sessions of the user. Because the person proved they own the email, it also sets `email_verified_at` if it was `null`. Accounts without a password (Google or Microsoft only) can use it to add one.

## Constraints and indexes

| Name | Definition |
|---|---|
| `email_tokens_pkey` | Primary key on `id` |
| `email_tokens_token_hash_uq` | Unique on `token_hash` |
| `email_tokens_user_id_purpose_uq` | Unique on `(user_id, purpose)`. Also the index for the foreign key `user_id` |
| `email_tokens_purpose_ck` | `check (purpose in ('verify_email','reset_password'))` |
| `email_tokens_email_lower_ck` | `check (email = lower(email))` |
| `email_tokens_expires_at_idx` | Index on `expires_at` (cleanup job) |

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Access rules

| Who | Read | Write |
|---|---|---|
| Anyone (not logged in) | Nothing | Request a password reset for an email. The API answers the same way whether the email exists or not, so the endpoint does not reveal accounts. Limited to a few requests per email and hour |
| The logged-in user | Nothing | Request a new verification link for their own email, same rate limit |
| Holder of a valid token | Nothing | Use the token once for its purpose |

## Open questions

- None.
