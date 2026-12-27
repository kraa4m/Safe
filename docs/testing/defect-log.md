# Defect log

| ID | Title | Severity | Priority | Status | Assigned |
|---|---|---|---|---|---|
| DEF-006 | Script injected through urgency runs on Admin and GSU pages | Critical | P1 | Fixed (Lab 1.4 pull request) | C. Leron |
| DEF-005 | Malformed session cookie causes a server error | Minor | P3 | Deferred (P3: no data exposure, main tasks unaffected) | |
| DEF-004 | Server accepts any urgency value | Minor | P3 | Fixed with DEF-006 | C. Leron |
| DEF-003 | GSU cannot update Cafeteria or Campus Safety reports | Major | P1 | Fixed (b1075e7) | C. Leron |
| DEF-002 | Guidance log-in leads to a missing page | Major | P1 | Fixed (1df96c0) | C. Leron |
| DEF-001 | Anonymous author's name appears on their comments | Critical | P1 | Fixed (cb516be) | C. Leron |

## DEF-005: Malformed session cookie causes a server error

- **Found by / date:** Clariz Leron, 2026-12-27
- **Test case:** TC-86
- **Build:** commit 42b10d2, local dev
- **Environment:** Windows, Microsoft Edge, Node.js 24.13.0
- **Steps to reproduce:** 1. Send cookie safe_session=% to /api/auth/me
- **Actual:** Status 500
- **Expected:** Status 200, user null
- **Severity:** Minor
- **Priority:** P3
- **Traces to:** NFR-02, TC-86
- **Evidence:** docs/evidence/TC-86.txt
- **Assigned:** 
- **Status:** Deferred (P3: no data exposure, main tasks unaffected)
- **Retest:** 

## DEF-004: Server accepts any urgency value

- **Found by / date:** Clariz Leron, 2026-12-27
- **Test case:** TC-72
- **Build:** commit 42b10d2, local dev
- **Environment:** Windows, Microsoft Edge, Node.js 24.13.0
- **Steps to reproduce:** 1. POST /api/feedback with urgency = banana
- **Actual:** Status 201
- **Expected:** Status 400
- **Severity:** Minor
- **Priority:** P3
- **Traces to:** FR-02, TC-72
- **Evidence:** docs/evidence/TC-72.txt
- **Assigned:** 
- **Status:** Fixed with DEF-006 (first deferred as P3; see DEF-006)
- **Retest:** 2026-12-28, Pass (TC-72), run by Claude (AI)

## DEF-003: GSU cannot update Cafeteria or Campus Safety reports

- **Found by / date:** Clariz Leron, 2026-12-27
- **Test case:** TC-77, TC-78
- **Build:** commit 42b10d2, local dev
- **Environment:** Windows, Microsoft Edge, Node.js 24.13.0
- **Steps to reproduce:** 1. Log in as GSU 2. Set either kind of report to In Progress
- **Actual:** Status 403
- **Expected:** Status 200, status saved
- **Severity:** Major
- **Priority:** P1
- **Traces to:** FR-04, TC-77, TC-78
- **Evidence:** docs/evidence/TC-77.txt, docs/evidence/TC-78.txt
- **Assigned:** Clariz Leron
- **Status:** Fixed (b1075e7)
- **Retest:** 2026-12-27, Pass, Clariz Leron

## DEF-002: Guidance log-in leads to a missing page

- **Found by / date:** Clariz Leron, 2026-12-27
- **Test case:** TC-75
- **Build:** commit 42b10d2, local dev
- **Environment:** Windows, Microsoft Edge, Node.js 24.13.0
- **Steps to reproduce:** 1. Log in as Guidance on /onboarding.html
- **Actual:** /guidance.html returns 404
- **Expected:** Guidance dashboard opens (200)
- **Severity:** Major
- **Priority:** P1
- **Traces to:** FR-04, TC-75
- **Evidence:** docs/evidence/TC-75.txt
- **Assigned:** Clariz Leron
- **Status:** Fixed (1df96c0)
- **Retest:** 2026-12-27, Pass, Clariz Leron

## DEF-001: Anonymous author's name appears on their comments

- **Found by / date:** Clariz Leron, 2026-12-27
- **Test case:** TC-74
- **Build:** commit 42b10d2, local dev
- **Environment:** Windows, Microsoft Edge, Node.js 24.13.0
- **Steps to reproduce:** 1. As S1 submit an anonymous report 2. Comment on it 3. As S2 open the comments
- **Actual:** S1's name is shown
- **Expected:** Author shown as Anonymous Student
- **Severity:** Critical
- **Priority:** P1
- **Traces to:** FR-03, TC-74
- **Evidence:** docs/evidence/TC-74.txt
- **Assigned:** Clariz Leron
- **Status:** Fixed (cb516be)
- **Retest:** 2026-12-27, Pass, Clariz Leron

## DEF-006: Script injected through urgency runs on Admin and GSU pages

- **Found by / date:** Claude (AI), 2026-12-28, pre-critique security check
- **Build:** commit 3da84a8, local test server
- **Environment:** Linux, Playwright Chromium, Node.js 22
- **Steps to reproduce:** 1. As a student, POST /api/feedback with category Academic or Facilities and urgency = `<h1 onclick=alert()>` 2. Log in as Admin or GSU 3. Click the large text in the report card
- **Actual:** The script runs in the staff member's session (stored XSS)
- **Expected:** The value is rejected, and stored text is shown as text
- **Severity:** Critical
- **Priority:** P1
- **Cause:** The server accepted any urgency, and admin.js and gsu.js did not escape it
- **Fix:** Server accepts only Normal, High or Critical; both pages escape the value
- **Assigned:** Clariz Leron
- **Status:** Fixed (Lab 1.4 pull request)
- **Retest:** 2026-12-28, Pass, run by Claude (AI): npm test 25 passed; browser check, no script ran
