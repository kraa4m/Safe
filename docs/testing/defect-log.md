# Defect log

| ID | Title | Severity | Priority | Status | Assigned |
|---|---|---|---|---|---|
| DEF-005 | Malformed session cookie causes a server error | Minor | P3 | Deferred (P3: no data exposure, main tasks unaffected) | |
| DEF-004 | Server accepts any urgency value | Minor | P3 | Deferred (P3: no data exposure, main tasks unaffected) | |
| DEF-003 | GSU cannot update Cafeteria or Campus Safety reports | Major | P1 | Fixed (b1075e7) | J. Eloreta |
| DEF-002 | Guidance log-in leads to a missing page | Major | P1 | Fixed (1df96c0) | J. Eloreta |
| DEF-001 | Anonymous author's name appears on their comments | Critical | P1 | Fixed (cb516be) | J. Eloreta |

## DEF-005: Malformed session cookie causes a server error

- **Found by / date:** Jake Roi Eloreta, 2026-12-27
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

- **Found by / date:** Jake Roi Eloreta, 2026-12-27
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
- **Status:** Deferred (P3: no data exposure, main tasks unaffected)
- **Retest:** 

## DEF-003: GSU cannot update Cafeteria or Campus Safety reports

- **Found by / date:** Jake Roi Eloreta, 2026-12-27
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
- **Assigned:** Jake Roi Eloreta
- **Status:** Fixed (b1075e7)
- **Retest:** 2026-12-27, Pass, Jake Roi Eloreta

## DEF-002: Guidance log-in leads to a missing page

- **Found by / date:** Jake Roi Eloreta, 2026-12-27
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
- **Assigned:** Jake Roi Eloreta
- **Status:** Fixed (1df96c0)
- **Retest:** 2026-12-27, Pass, Jake Roi Eloreta

## DEF-001: Anonymous author's name appears on their comments

- **Found by / date:** Jake Roi Eloreta, 2026-12-27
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
- **Assigned:** Jake Roi Eloreta
- **Status:** Fixed (cb516be)
- **Retest:** 2026-12-27, Pass, Jake Roi Eloreta
