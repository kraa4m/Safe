# CSPC S.A.F.E. (Suggestions And Feedback Engagement)

## What it does and who uses it
A campus feedback portal for Camarines Sur Polytechnic Colleges. Students submit and follow feedback. Faculty submit academic and administrative feedback. School Administration, GSU, Guidance Office and MICT & ICTU staff handle the reports assigned to them.

## Live URL
Not yet deployed.

## Technology
Node.js 22.12 or later, Express, EJS, MySQL/MariaDB (mysql2), plain HTML, CSS and JavaScript, Vitest and Supertest.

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
| DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | Database connection | Live |
| DB_SSL | `true` if the database requires TLS | Depends on host |
| SESSION_SECRET | Signs CSRF tokens | Live |
| ADMIN_EMAIL, ADMIN_PASSWORD | Administrator created at startup | First setup |
| GSU_EMAIL, GSU_PASSWORD | GSU account created at startup | No |

Faculty, Guidance and MICT & ICTU accounts are created by the administrator in **Stakeholder Accounts**.

## Database
See [docs/schema.md](docs/schema.md). Tables are created when the app starts.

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
Copy `.env.test.example` to `.env.test`, then run `npm test`. This **erases** the `cspc_safe_test` database.

## Deployment
Host: not yet chosen. Build command: `npm ci --omit=dev`. Start command: `npm start`. Schema changes are applied by the app at startup. Log reading and rollback steps depend on the host and will be added after it is chosen.

## Known issues
- DEF-005: a damaged session cookie causes a 500 error. Not fixed: it is low priority and exposes no data.
- Reloading or leaving a dashboard logs the user out. Not changed: the page does this on purpose.
- There is no limit on repeated wrong log-in attempts. Not fixed: only Critical and P1 items are changed during the freeze.
- Staff pages and pop-up forms have not had an accessibility test.
- The system is not deployed yet, and no backup restore has been tested.
- Old passwords remain in the Git history and must be changed.

## AI-use disclosure
AI (Claude) helped write code, tests and documents. See [the AI log](docs/testing/ai-assisted-development-log.md).

## Licence
MIT. See [LICENSE](LICENSE).
