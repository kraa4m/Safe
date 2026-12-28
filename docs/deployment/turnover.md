# TURNOVER NOTE — CSPC S.A.F.E.

**Written:** 2026-12-28; live deployment smoke verification completed.

## 1. Accounts and ownership

- **GitHub:** Repository `kraa4m/Safe`; transfer repository administration to
  the next group through GitHub's organization/repository settings.
- **Hosting:** Render Free Web Service (`cspc-safe`) is live at
  https://cspc-safe.onrender.com/. Confirm the authorized account owner in the
  Render Dashboard.
- **Database:** A managed MySQL-compatible production database is configured.
  Confirm the database provider, instance name, and account owner through the
  approved project handover process.
- Use group-controlled accounts and record the authorized owner and transfer
  procedure here after provisioning. Confirm that the instructor accepts the
  free-tier limitations before using this stack for a demonstration.
- Never place account passwords or recovery codes in this note.

## 2. Secrets and rotation

Secrets belong in the hosting provider's environment settings or approved
secrets manager, never in Git, this note, screenshots, or chat. To rotate
`SESSION_SECRET`:

1. Generate a new value on a trusted terminal with
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Replace `SESSION_SECRET` in the host's settings without recording the value.
3. Restart/redeploy the app and verify `/api/health`, sign-in, and form
   submission.
4. Tell users they may need to sign in again if the rotation invalidates
   outstanding CSRF tokens.

Rotate `DB_PASSWORD` by updating the managed database account and the matching
host setting together, then verify `/api/health`. Do not put generated values
in a screenshot or in this turnover note.

## 3. When the service fails

Check in this order:

1. Hosting provider status page and application state.
2. Latest application logs for startup, database, and request errors; redact
   secrets before sharing log excerpts.
3. `GET /health` for the HTTP process.
4. `GET /api/health` for the MySQL connection.
5. Managed database status, network allowlist, TLS setting, and host
   environment variable names. Never print `DB_PASSWORD` or `SESSION_SECRET`.

## 4. Backups

No verified production backup schedule or restore test is recorded in this
workspace. Before handover, record the provider's backup/export command,
retention period, storage location, access owner, and the date/result of a
restore test. Keep backups in access-controlled storage separate from the app
repository.

## 5. Known issues

See [Known issues and outstanding deployment work in the README](../../README.md#known-issues).
The live deployment and core smoke tests are complete. A tested restore,
clean-clone sign-off, and accepted S.A.F.E.-specific deferral list remain
pending.

## 6. Next steps

1. Confirm the Render and database account owners, current service settings,
   and deployed commit with the project owner.
2. After the pending changes pass tests, deploy them and repeat the live smoke
   tests, including the ticket-reference and session-persistence checks.
3. Complete the clean-clone test with another group, set up and test backups,
   and record the verified recovery steps here.
