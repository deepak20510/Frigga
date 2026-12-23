# Trackline

A notebook-style job application tracker so students know who to follow up with and when.

## Features
- Cookie-based authentication (register, login, logout, session restore on refresh)
- Create, edit, view, and delete applications with inline confirmation
- Status tracking (`saved`, `applied`, `interview`, `offer`, `rejected`) with chronological history
- Search (regex-escaped), status filter, sorting, and pagination
- Summary strip with per-status counts, overdue count, and "Follow up today" list
- Responsive ledger layout down to 375px with keyboard focus states
- Loading, empty, and error states on every screen

## Tech
- **Server:** Node 20+, Express 5, MongoDB + Mongoose, `zod`, `bcryptjs`, `jsonwebtoken`, `helmet`, `express-rate-limit`
- **Client:** React 19 (Vite), React Router 7, plain CSS (Fraunces + IBM Plex Sans)
- **Tests:** Vitest, Supertest, `mongodb-memory-server`

## Architecture
```
Browser (React + Vite :5173)
  │  /api proxy (httpOnly JWT cookie)
  ▼
Express 5 API (:5000)
  ├── routes/        authRoutes, applicationRoutes
  ├── middleware/    auth (cookie JWT), rateLimit, errorHandler
  ├── validators/    zod schemas (body + query)
  ├── controllers/   authController, applicationController
  └── models/        User, Application (indexed by userId)
  │
  ▼
MongoDB
```

## Setup
```sh
git clone https://github.com/deepak20510/Frigga.git
cd Frigga
npm install
npm --prefix server install
npm --prefix client install
copy .env.example .env
```
Edit `.env` and set `MONGO_URI` (local MongoDB or Atlas URI) and a random `JWT_SECRET`.

## Run
```sh
npm run dev
```
Starts the API on `http://localhost:5000` and the client on `http://localhost:5173` (Vite proxies `/api` to the server).

Production client build:
```sh
npm run build
```

## Tests
```sh
npm test
```
Runs the API test suite against an in-memory MongoDB instance (`auth`, `validation`, `CRUD + history`, `user A vs B ownership`, `escaped regex search`, `pagination`, and `stats`).

## Screenshots
Add screenshots taken locally with made-up data:
- Sign in / register
- Applications ledger with summary strip and "Follow up today"
- Add / edit side panel
- Application detail with status history
- Mobile view at 375px

## Known limitations
- No password reset or email verification flow.
- Date strings (`YYYY-MM-DD`) rely on the browser's local date for the "Follow up today" check.
- `server/package.json` audit flags upstream advisories from transitive packages.

## AI development experience
- **Antigravity** was used to implement Phases 1–8 against `AGENTS.md`, `SPEC.md`, and `TASKS.md`.
- **Code0** (to be completed in VS Code per `TASKS.md` and recorded in `CODE0_LOG.md`):
  1. Auth flow and security gap review
  2. Applications controller validation and ownership review
  3. Edge cases missed by the API tests
  4. Debugging a real UI bug
  5. Refactoring the largest component
