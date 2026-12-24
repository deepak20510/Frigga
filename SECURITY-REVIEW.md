# Authentication Security Review

## Authentication flow

- `POST /api/auth/register` validates the name, email, and password, checks for an existing email, hashes the password with bcrypt cost 10, creates the user, and sets the auth cookie.
- `POST /api/auth/login` validates the credentials, compares the password with bcrypt, and sets the auth cookie on success.
- `POST /api/auth/logout` clears the auth cookie.
- `GET /api/auth/me` validates the JWT and loads the authenticated user's public profile.
- Protected application routes use the same JWT middleware.
- The JWT contains `sub` as the user ID and expires after seven days.
- The `token` cookie is HTTP-only, `SameSite=Lax`, and `Secure` in production.
- Login and registration are limited to 20 requests per 15-minute window.

## Findings

### 1. Hardcoded MongoDB credentials

- **Severity:** High
- **Confidence:** 8/10
- **Location:** `server/src/config/env.js:5`
- **Category:** Hardcoded credentials
- **Details:** A MongoDB Atlas URI containing a username and password is used when `MONGO_URI` is unset. Anyone with repository access can obtain the credential and potentially access stored user and application data.
- **Recommended fix:** Revoke and rotate the exposed database credential. Remove the fallback and require `MONGO_URI` to be supplied securely at runtime.

### 2. Public/default JWT signing secret

- **Severity:** High
- **Confidence:** 8/10
- **Location:** `server/src/config/env.js:6`
- **Category:** Authentication failure
- **Details:** When `JWT_SECRET` is unset, the server silently uses a fixed fallback secret. An attacker who knows or derives a valid user ID could sign a JWT and have `requireAuth` accept it.
- **Recommended fix:** Remove the fallback and fail startup when `JWT_SECRET` is unset or too weak. Rotate any production secret that may have used the default.
