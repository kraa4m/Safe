# Live Deployment Smoke Test

**Status:** Partially complete; see individual results below.  
**Live URL:** https://cspc-safe.onrender.com/  
**Date:** 2026-12-28  
**Environment:** Windows PowerShell 5.1 and Microsoft Edge

Use invented account data. Do not include credentials, cookies, or tokens in
shared terminal output or screenshots.

## Terminal checks

```powershell
curl.exe -i https://cspc-safe.onrender.com/health
curl.exe -i https://cspc-safe.onrender.com/api/health
curl.exe -i https://cspc-safe.onrender.com/requests
curl.exe -i https://cspc-safe.onrender.com/index.html
```

| Check | Expected | Actual | Result |
| --- | --- | --- | --- |
| `curl /health` | Status `200` and `{"status":"ok"}` | `200`; `{"status":"ok"}` | Pass |
| `curl /api/health` | Status `200` and `{"status":"ok","database":"connected"}` | `200`; `{"status":"ok","database":"connected"}` | Pass |
| `curl /requests` | Status `404` and `{"error":"File not found."}` | `404`; `{"error":"File not found."}` | Pass; expected not-found check |
| `curl` a protected page (`/index.html`) | `302` or `303` with `Location: /login` | `303` with `Location: /onboarding.html`, which contains the sign-in flow | Partial; app uses `/onboarding.html` rather than `/login` |

The `/requests` not-found check is separate from the protected-page redirect
check.

The feedback smoke test below records the earlier deployed behavior, when the
confirmation toast did not show a reference. Our current code now shows a
ticket reference in both student feedback forms; we still need to deploy this
change and repeat the live check.

## Session persistence

The current app stores sessions in MySQL. We removed the page-leave and
onboarding logout requests, but those requests did not include the required
CSRF header and were rejected by the server; removing them alone does not prove
or fix a reported session-loss issue. After deployment, sign in, restart the
service, reload a protected page, and confirm the session remains active.
This check is pending.

## Browser checks

| Check | Expected | Actual | Result |
| --- | --- | --- | --- |
| Register a fresh account | Account created; no error page | Test account opened the student dashboard after registration | Pass |
| Log in | Lands on the main page for that role | Student dashboard shown for the signed-in test user; other prepared roles were not tested | Student pass; other roles pending |
| Do the main task (submit feedback) | Confirmation message with a reference | Feedback appeared in the feed and a confirmation toast was shown; no reference number was visible | Partial |
| Log in as a privileged role; act on that record | Change is visible to the first user | Administrator changed the report to Approved, and Approved was visible on the student dashboard | Pass |
| Log out; reopen a protected page | Redirected to `/login` | Signed-out browser displayed the onboarding sign-in page at `/onboarding.html` | Partial; app uses `/onboarding.html` rather than `/login` |

## Evidence

The following screenshots contain invented account data only. Session cookies
and credentials must remain redacted.

### `/health`

![PowerShell health check](images/health.png)

### `/api/health`

![PowerShell database health check](images/api-health.png)

### `/requests` not-found check

![PowerShell not-found response](images/requests.png)

### Register a fresh account

![Smoke-test account creation form](images/creating-account.png)

![Account created and student dashboard opened](images/account-created.png)

### Submit feedback

![Submitted feedback with confirmation message](images/submitted%20a%20report%3B%20with%20confimation%20message.png)

### Privileged action and student-visible update

![Administrator approved the report](images/admin%20approved%20the%20report.png)

![Approved status visible in the student dashboard](images/change%20(approved)%20visible%20to%20the%20user.png)

### Log out and return to sign-in

![After sign-out, the onboarding sign-in dialog is shown](images/logout;%20then%20login.png)
