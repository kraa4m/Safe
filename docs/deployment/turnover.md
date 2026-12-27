# Turnover note: CSPC S.A.F.E. (draft, written 2026-12-28)

1. **Accounts:** the GitHub repository is under `kraa4m`; transfer it in the repository settings. Hosting and database accounts are not yet created. No domain.
2. **Secrets:** keep `DB_PASSWORD`, `SESSION_SECRET` and account passwords only in the host settings. To rotate: change the value there and restart the app. For `DB_PASSWORD`, change it in the database first.
3. **When it fails, check first:** host status page, then app logs, then `/health`, then `/api/health` (database).
4. **Backups:** `mysqldump -h <host> -P <port> -u <user> -p <database> > backup.sql`. Keep it outside the repository. No restore has been tested yet.
5. **Known issues:** see [README](../../README.md#known-issues).
6. **Next steps:** change old passwords and clean the Git history; deploy and smoke-test; test a backup restore.
