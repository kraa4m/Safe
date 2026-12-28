# Deployment record

## Deployment 1.3

Our group deployed CSPC S.A.F.E. to Render and ran the live smoke tests on
December 28, 2026. We have left details that still need checking marked below
instead of guessing.

| Field | Record |
|---|---|
| Date and time | Our notes record 2026-12-28 09:36 +08:00 for deployment/smoke verification. We still need to confirm the release time in Render. |
| By | Group 10 |
| Commit (main) | Our notes list `b4a10874d03fa6ac74afb259c91e4d13e8539928`. We still need to confirm the deployed commit in Render; our current `main` is `56a1bd2`. |
| Target | Render Free Web Service / `cspc-safe` |
| Live URL | https://cspc-safe.onrender.com/ |
| Changes | We deployed the application and completed the live smoke checks. No related issue or pull request was recorded. |
| Schema | The app creates the database tables and applies compatibility migrations at startup through `initializeDatabase()` in `app.js`. There is no separate `db/schema.sql` file. |
| Build / start | Our notes list `npm ci` and `npm start`. We still need to check these against the Render service settings. |
| Smoke test | We passed `/health`, `/api/health`, registration, and the administrator status update. Feedback submission showed a success toast but no reference number, so that check is partial. Protected-page redirects go to `/onboarding.html`, not the handout's example `/login`. See [smoke-test.md](smoke-test.md). |
| Application logs | We use the `cspc-safe` service logs in the Render Dashboard. The next group should confirm they can access them. |
| Rollback | If we need to roll back the app, we select the previous successful deployment in the Render Dashboard, then check `/health` and `/api/health`. Database rollback needs a tested backup restore, which we have not done. |
| Backup / restore | We have not recorded a production backup schedule or tested a restore. |

## Host checks

| Check | What we know |
|---|---|
| Free use lasts until Week 18 | We have not confirmed the plan's expiry date. |
| Managed database available and reachable | `/api/health` reported a connected database during our smoke test. Our notes say TiDB Cloud Starter; we still need to confirm the provider and database name in the account dashboard. |
| Sign-up without a credit card | We have not recorded this; the account owner should confirm. |
| Sleeps when idle | We have not confirmed the current Render plan behavior. |
| Readable application logs | Render service logs are available in the dashboard; the next group should confirm its account access. |
| Automatic HTTPS | Confirmed: our live URL uses HTTPS. |

We keep database passwords, session secrets, and account passwords out of this
record. We will add the remaining details after checking the provider accounts.
