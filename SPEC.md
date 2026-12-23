# Trackline: job application tracker

**Problem:** students apply to many places and forget who to follow up with and when.

## Stack
MongoDB + Mongoose, Express 5, React (Vite) + React Router, Node 20+, zod, bcryptjs, jsonwebtoken, helmet, express-rate-limit. Tests: Vitest, Supertest, mongodb-memory-server. Plain CSS.
Folders: `server/`, `client/`; root `npm run dev` starts both (concurrently). Vite proxies `/api` to the server.

## Data
**User:** name, email (unique, lowercase), passwordHash.
**Application:** userId (indexed), company*, role*, status (saved | applied | interview | offer | rejected, default saved), appliedOn, followUpOn, location, link (http/https only), notes (max 2000), history [{status, at}].
`*` required. Dates are `YYYY-MM-DD` strings to avoid timezone shifts.

## API (`/api`)
| Method | Path | Purpose |
|---|---|---|
| POST | /auth/register, /auth/login, /auth/logout | account |
| GET | /auth/me | current user |
| GET | /applications?q=&status=&sort=&page= | list, search, filter, paginate |
| POST | /applications | create |
| GET, PATCH, DELETE | /applications/:id | one record |
| GET | /applications/stats?today= | counts per status, overdue follow-ups |

## Must-haves
- JWT in an httpOnly, sameSite=lax cookie (secure in production). Password min 8 characters.
- zod validates every body and query. Escape `q` before using it in a regex.
- Every query filters by userId. Another user's record returns 404.
- Errors are `{ error: { message, fields? } }` with 400, 401, 404, 409, 429 or 500. No stack traces sent.
- Invalid ObjectId returns 404, not 500. Duplicate email returns 409.
- A status change appends to history.
- Express 5: don't reassign `req.query`; async errors reach the error handler without wrappers.
- The stats aggregation must convert userId to an ObjectId.

## Screens
1. Login / register
2. Applications: summary strip, "Follow up today" list, search, status filter, table
3. Add / edit form in a side panel
4. Detail with status history

Every screen has loading, empty and error states. Delete asks for confirmation.

## Design
Should feel like a well-kept notebook or ledger, not a template dashboard.
- Background `#FAFAF7`, text `#1C1B18`, lines `#E4E1D8`, one accent `#1F5C4A`.
- Headings: Fraunces. Body: IBM Plex Sans. Numbers and dates: tabular figures.
- A dense, aligned table with thin rules, not a grid of cards. Stats are one inline row.
- Status is a small coloured dot plus a word. Corners 4px. Shadow only on the side panel.
- No gradients, glass effects, emojis, hero sections or centred marketing copy.
- Plain labels ("Add application", "No applications yet").
- Works at 375px (rows stack), visible keyboard focus, labelled inputs.
