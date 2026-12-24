# Code0 Log

## Completed tasks

### 1

- **Task / What I asked:** Explain the auth flow and find security gaps.
- **What Code0 suggested:** Authentication uses bcrypt-hashed passwords and a seven-day JWT in an HTTP-only, SameSite=Lax cookie. It found a hardcoded MongoDB credential fallback and a public JWT-secret fallback, recommending secure runtime configuration and secret rotation.
- **What I checked myself:** Reviewed auth routes, controller, middleware, user model, client session handling, rate limiter, environment configuration, and API tests. After fixing the issues, `npm test` passed all 7 tests.
- **Outcome:** Findings were committed as `7e37a37`; insecure fallbacks were removed and startup validation added. Credential rotation remains an external action, and exposed values remain in repository history.

### 2

- **Task / What I asked:** Review the applications controller for missing validation or ownership checks.
- **What Code0 suggested:** Record operations are scoped to the authenticated user; date validation checks formatting but not calendar validity.
- **What I checked myself:** Confirmed protected routes use `requireAuth`, all record operations scope by `userId`, and stats aggregate by authenticated user ID. Confirmed validators accepted impossible dates such as `2026-02-31`.
- **Outcome:** No missing ownership check found. Calendar-date validation was added in the subsequent test-edge-case task.

### 3

- **Task / What I asked:** Suggest edge cases the tests miss; add one and run it.
- **What Code0 suggested:** Reject format-correct but impossible dates, such as `2026-02-30`, with a 400 response and a `followUpOn` field error.
- **What I checked myself:** Added real-calendar validation for application date fields and the stats `today` query, plus an API regression test for `2026-02-30`.
- **Outcome:** `npm test` passed: 8 tests, including the impossible-date regression.

### 4

- **Task / What I asked:** Debug a real bug found during the UI phase.
- **What Code0 suggested:** A failed detail load after navigating to another application could leave the prior item's details visible because the failed request did not clear `item`.
- **What I checked myself:** Confirmed the detail loader set an error on failure but retained the prior item, while the error-only state renders only when there is no item. Cleared the old item at the start of each load.
- **Outcome:** Updated `client/src/pages/ApplicationDetailPage.jsx`. The manual UI scenario (navigate from an existing detail to an invalid ID) was not run here; no client test runner is configured.
