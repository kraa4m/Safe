# Source Code Inspection Report

- Repository inspected: https://github.com/yanyandayag55-blip/campus-voice
- Commit: 858743f
- Module(s): app.js, config/db.js, routes, controllers, models, middleware, views, tests, docs/testing
- Date: December 27, 2026
- Duration: 46 minutes 
- Author:
- Reader / Inspector / Recorder / Moderator:

| Finding | Location (file:line) | Checklist item | Severity | Description | Evidence |
| --- | --- | --- | --- | --- | --- |
| IN-01 | config/db.js:51-64 | f. Secrets and credentials | Critical | Admin, guidance, student and teacher accounts are created with a password written in the source whenever the users table is empty, including in production. The password is also published in the repository documents. | Code excerpt: bcrypt.hashSync('[redacted]', 10); no environment check |
| IN-02 | middleware/auth.js:5-8 | d. Role checked on protected routes | Major | Role checks use only the value saved in the session, so a deactivated user who is already logged in keeps access while the session stays active. | Code excerpt; is_active is checked only at login |
| IN-03 | docs/testing/run-tests.js:100-111 | j. Requirements traceable to tests | Major | Keyboard, responsive and performance cases are marked Pass by a script that searches source text. It does not run the steps written in the test cases. | TC-18 code checks only for "<label" and ":focus-visible" |
| IN-04 | docs/testing/test-cases.md; docs/testing/run-tests.js | j. Requirements traceable to tests | Major | Test cases are recorded as Pass, but running the evidence script on this commit fails 6 of 28. | TC-02, TC-03, TC-21, TC-22, TC-26, TC-27 report FAIL |
| IN-05 | tests/setup/test-db.js | i. AI-generated sections covered by tests | Major | The test database returns fixed numbers for the report statistics query, so the report calculations (AI-06) are never tested by npm test. | Code excerpt: fixed total 2, pending 2, resolved 0 |
| IN-06 | controllers/feedbackController.js:11 | j. Requirements traceable to tests | Major | TC-02 and TC-03 expect status 400, but invalid submissions return 422, although both cases are marked Pass. | Code excerpt and test case table |
| IN-07 | README.md, clean-clone setup | j. Traceability (setup) | Major | .env.example and .env.test.example are not in the repository. The setup step that copies .env.example cannot be followed, and npm test stops on a clean clone. | npm test: "Refusing to reset a database other than campus_voice_test" |
| IN-08 | controllers/feedbackController.js:28; controllers/adminController.js:13 | e. Errors handled | Minor | A repeated query parameter causes a server error instead of an input message. | GET /track?code=a&code=b returns 500 |
| IN-09 | controllers/adminController.js:20,27,56; controllers/feedbackController.js:38 | c. Server-side validation | Minor | The id in the URL is passed to the database without checking that it is a number. | Code excerpt (found by reading, not run on PostgreSQL) |
| IN-10 | controllers/adminController.js:42-52 | c. Server-side validation | Minor | Admin account creation has no name length limit, while sign-up limits names to 80 characters. | Compare with controllers/authController.js:46 |
| IN-11 | controllers/authController.js:58; app.js:33 | g. Names, no dead code | Minor | Logout clears a cookie named connect.sid, but the session cookie is named sid. | Code excerpt |
| IN-12 | config/db.js:1-2 | g. / h. Code organisation | Minor | The application database module loads code from the tests folder. | require('../tests/setup/test-db') |

## Checklist results

| Item | Result |
| --- | --- |
| a. SQL parameterised | No finding |
| b. Output escaped | No finding (unescaped tags are used only for includes and icons) |
| c. Server-side validation | IN-09, IN-10 |
| d. Role and ownership | IN-02 (ownership check on student feedback is present) |
| e. Errors handled | IN-08 (no technical details are shown to users) |
| f. No secrets or credentials | IN-01 |
| g. Clear names, no dead code | IN-11, IN-12 |
| h. Small functions | No finding |
| i. AI sections covered | IN-05 |
| j. Requirements traceable | IN-03, IN-04, IN-06, IN-07 |

Summary: Critical 1 · Major 6 · Minor 5 · Trivial 0

Recommendation: Accept after fixes

