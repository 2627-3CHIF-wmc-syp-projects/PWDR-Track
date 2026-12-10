# USER IDENTITIES

Back to [entity index](../ENTITIES.md)

## Purpose

One row per external sign-in account linked to a user: "Continue with Google" and "Continue with Microsoft" on the Log in screen. A user can have none (password only), one or both.

A separate table (instead of `google_id` and `microsoft_id` columns on `users`) keeps `users` free of provider details and allows another provider later without a schema change.

Screens: Log in, Account.

## Columns

| Column | Type | Null | Notes |
|---|---|---|---|
| `id` | `uuid` | no | Primary key, UUID v7 |
| `user_id` | `uuid` | no | Foreign key to `users` |
| `provider` | `text` | no | Check: `provider in ('google','microsoft')` |
| `provider_subject` | `text` | no | The stable account id from the provider (`sub` claim of the ID token). Never the email, because emails can change |
| `email` | `text` | yes | Email reported by the provider at the last login, lowercase. Only for display and for linking, not for login |
| `created_at` | `timestamptz` | no | Default `now()` |
| `last_used_at` | `timestamptz` | yes | Updated on every login through this provider |

No provider access or refresh tokens are stored. The app only needs the provider to prove who the person is, it does not call Google or Microsoft APIs on their behalf.

## Constraints and indexes

| Name | Definition |
|---|---|
| `user_identities_pkey` | Primary key on `id` |
| `user_identities_provider_subject_uq` | Unique on `(provider, provider_subject)`: one external account belongs to exactly one user |
| `user_identities_user_id_provider_uq` | Unique on `(user_id, provider)`: one Google and one Microsoft account per user at most |
| `user_identities_provider_ck` | `check (provider in ('google','microsoft'))` |

`user_identities_user_id_provider_uq` also serves as the index for the foreign key `user_id`.

## Relationships

| Foreign key | References | On delete |
|---|---|---|
| `user_id` | `users.id` | `cascade` |

## Login flow

1. The API checks the ID token from the provider and reads `sub` and `email`.
2. A row with `(provider, sub)` exists → log in as that user.
3. Otherwise a user with the same email exists **and** the provider says the email is verified → link a new identity to that user.
4. Otherwise → create a new `users` row (no password) and the identity. `email_verified_at` is set to `now()` only if the provider says the email is verified; otherwise the API sends a verification link like for a password account.

Step 3 is only safe with a verified email, otherwise someone could take over an account by creating a provider account with another person's email.

## Access rules

| Who | Read | Write |
|---|---|---|
| The user | `provider`, `email`, `created_at`, `last_used_at` of their own rows | Unlink a provider (only if another sign-in method remains) |
| Everyone else | Nothing | Nothing |
