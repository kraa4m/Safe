# CSPC S.A.F.E. (Suggestions And Feedback Engagement)

## What it does and who uses it
Our group built CSPC S.A.F.E. as a campus feedback portal for Camarines Sur
Polytechnic Colleges. Students submit and follow feedback. Faculty submit
academic and administrative feedback. School Administration, GSU, Guidance
Office, and MICT & ICTU staff handle the reports assigned to them.

## Live URL

https://cspc-safe.onrender.com/

We live-smoke-tested our Render deployment on 2026-12-28. We checked process
health, database connectivity, protected-route redirects, student registration,
feedback submission, sign-out, and protected-page access after sign-out.

## Technology
We use Node.js 22.12 or later, Express, EJS, MySQL/MariaDB (`mysql2`), HTML,
CSS, JavaScript, Vitest, and Supertest.

## Setup from a clean clone
1. Install Git and Node.js 22.12 or later. Install XAMPP, then start **MySQL** in its control panel.
2. `git clone https://github.com/kraa4m/Safe`
3. `cd Safe`
4. `npm ci`
5. `copy .env.example .env` (PowerShell or Command Prompt)
6. Open `.env`. For XAMPP defaults, leave `DB_USER=root` and `DB_PASSWORD` blank. To create the administrator, fill in `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 or more characters).
7. `npm start`
8. Open http://localhost:3000. The database and tables are created automatically.

## Environment variables
| Name | Purpose | Needed |
|---|---|---|
| NODE_ENV | `production` on the live server (secure cookies) | Live |
| PORT | Port to listen on; default 3000 | No |
| DB_HOST | MySQL/MariaDB server hostname | Live |
| DB_PORT | MySQL/MariaDB server port; defaults to 3306 | No |
| DB_USER | Database account | Live |
| DB_PASSWORD | Database account password | Live, if required by the database |
| DB_NAME | Database name; created by the app when the account has permission | Live |
| DB_SSL | `true` if the database requires TLS | Depends on host |
| SESSION_SECRET | Stable secret used to sign CSRF tokens | Live |
| ADMIN_EMAIL | Email for the administrator created at startup | Optional; set with `ADMIN_PASSWORD` |
| ADMIN_PASSWORD | Administrator password (12–128 characters) | Optional; set with `ADMIN_EMAIL` |
| GSU_EMAIL | Email for the GSU account created at startup | Optional; set with `GSU_PASSWORD` |
| GSU_PASSWORD | GSU password (12–128 characters) | Optional; set with `GSU_EMAIL` |

Faculty, Guidance and MICT & ICTU accounts are created by the administrator in **Stakeholder Accounts**.

## Database
Our database tables are created when the app starts. See
[docs/schema.md](docs/schema.md) for the schema details.

## Routes
| Method and path | Use | Who |
|---|---|---|
| GET /health | App is running | Anyone |
| GET /api/health | App and database are running | Anyone |
| GET /api/csrf-token | Token for changes | Anyone |
| POST /api/auth/register, /api/auth/login, /api/auth/logout | Account | Anyone |
| GET /api/auth/me | Current user | Anyone |
| PATCH /api/profile | Edit profile | Logged in |
| GET, POST /api/feedback | List and submit feedback | Logged in |
| POST /api/feedback/:id/vote | Vote | Logged in |
| /api/feedback/:id/comments | Read and add comments | Logged in, with access to the report |
| GET /api/admin/feedback | Administration queue | Admin |
| GET /api/gsu/feedback | GSU queue | GSU, Admin |
| GET /api/stakeholder/feedback | Office queue | Faculty, Guidance, MICT |
| PATCH /api/{admin,gsu,stakeholder}/feedback/:id/status | Change status | Responsible staff |
| GET, POST /api/admin/stakeholders | Staff and faculty accounts | Admin |

## Testing
To run our tests, copy `.env.test.example` to `.env.test`, then run `npm test`.
This **erases** the `cspc_safe_test` database.

## Deployment

We host the live app on Render at https://cspc-safe.onrender.com/. Our
deployment record lists `npm ci` as the build command and `npm start` as the
start command; we still need to confirm these match the current Render service
settings.

Our app creates the configured database and its tables during startup through
`initializeDatabase()` in `app.js`. There is no separate `db/schema.sql` file.
For a schema change, we update the startup schema and any required migration in
`app.js`, make sure it is safe to run against an existing database, and update
`docs/schema.md`. We test it against the dedicated test database before
deploying. We back up production data before a change that could alter or
remove data.

To inspect runtime output, we open the `cspc-safe` service in the Render
Dashboard and view its logs. To roll back application code, we select the
previous successful deployment in Render and verify `/health` and
`/api/health`. Database rollback requires a verified backup and restore
procedure; we have not yet tested a production restore.

See the [deployment record](docs/deployment/deployment-record.md),
[smoke-test record](docs/deployment/smoke-test.md), and
[turnover note](docs/deployment/turnover.md).

## Known issues
- DEF-005: a damaged session cookie causes a 500 error. We have not fixed this
  low-priority issue.
- We have not added a limit for repeated incorrect login attempts.
- We have not completed an accessibility test for staff pages and pop-up forms.
- We have administrator walkthrough evidence; evidence for other prepared
  roles is still pending.
- We have not tested a backup restore or completed the clean-clone sign-off.
- We still need to verify on the deployed service that a signed-in session
  survives a server restart and page reload.
- Old passwords remain in the Git history. We need to change them and clean the
  history.

## AI-use disclosure
Our group used GitHub Copilot as an AI assistant while working on the project.
We used it to understand and review the codebase, troubleshoot deployment and
documentation questions, and draft or revise project documents. We reviewed
and adapted its suggestions, and our group is responsible for the final code
and deliverables. Claude also assisted with earlier development work; see
[our AI-assisted development log](docs/testing/ai-assisted-development-log.md)
for recorded examples.

## Licence
MIT. See [LICENSE](LICENSE).
