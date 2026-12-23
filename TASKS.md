# Tasks

Start a new Antigravity chat for each phase and paste:

> Read AGENTS.md and SPEC.md. Do Phase N from TASKS.md only.

After its check passes: `git add -A && git commit -m "<message>"`.
Before the first commit, confirm `.gitignore` lists `node_modules` and `.env`.

| Phase | Build | Check | Commit |
|---|---|---|---|
| 1 | Folders, scripts, env, DB connection, error handler, health route | `npm run dev` starts both | chore: project setup |
| 2 | User model, auth routes, auth middleware, rate limit | register, login, me work | feat: authentication |
| 3 | Application model, validators, CRUD, search, filter, pages, stats | requests return expected codes | feat: applications API |
| 4 | API tests: auth, CRUD, validation, ownership (user A vs B), search, stats | `npm test` passes | test: API workflows |
| 5 | Auth screens, protected routes, API wrapper | login survives refresh | feat: auth UI |
| 6 | Applications table, side panel, detail, stats, all states | every workflow works | feat: applications UI |
| 7 | Design pass against SPEC "Design", mobile, keyboard | looks right at 375px and desktop | style: visual polish |
| 8 | README (outline below) | setup works from a fresh clone | docs: README |

## Code0 (required by Frigga, you do these yourself in VS Code)
Open the same folder in VS Code with Code0. Do at least four and note each one straight away in `CODE0_LOG.md`.
1. After phase 2: "Explain the auth flow and find security gaps."
2. After phase 3: "Review the applications controller for missing validation or ownership checks."
3. After phase 4: "Suggest edge cases these tests miss." Add one and run it.
4. During phase 6: debug a real bug you found.
5. After phase 7: refactor your largest component.

Log format: **Task / What I asked / What Code0 suggested / What I checked myself / Outcome**.
Record only what really happened, including wrong suggestions.

## Manual test
- [ ] Register, log out, log in; wrong password shows a message
- [ ] Add, edit, change status, delete
- [ ] Empty company and bad link are rejected with a field message
- [ ] Search `(` does not crash
- [ ] Second account cannot open the first account's record
- [ ] Stop the server: the UI shows an error, not a blank page

## README outline
Name and description, features, tech, architecture diagram, setup, run, tests, screenshots (take them yourself, with made-up data), known limitations, AI development experience (Code0 log summarised as 3-5 tasks, and state that Antigravity was also used).

## Submit
- [ ] Repo is public, no `.env` or secrets in it
- [ ] Fresh clone installs and runs
- [ ] You can explain: cookie auth, ownership check, validation, stats query
