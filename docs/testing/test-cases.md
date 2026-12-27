# Test cases — CSPC S.A.F.E.

Run: 2026-12-27T14:56:56.838Z · http://localhost:3000

Requirement IDs are provisional: replace them with the CI3 ids.

## Traceability

| Req. | Requirement | Priority | Test cases |
|---|---|---|---|
| FR-01 | Students register and log in | Must | TC-01, TC-02, TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-53, TC-54, TC-55, TC-56, TC-57, TC-58, TC-63, TC-64, TC-65, TC-66, TC-67, TC-68, TC-69, TC-70, TC-89 |
| FR-02 | Users submit feedback | Must | TC-09, TC-10, TC-11, TC-12, TC-13, TC-14, TC-15, TC-16, TC-17, TC-18, TC-19, TC-20, TC-21, TC-22, TC-71, TC-72 |
| FR-03 | Anonymous reports hide the author | Must | TC-74 |
| FR-04 | Each office handles only its categories | Must | TC-73, TC-75, TC-76, TC-77, TC-78, TC-79, TC-80, TC-81 |
| FR-05 | Users vote and comment | Should | TC-23, TC-24, TC-25, TC-26, TC-27, TC-28, TC-29, TC-82 |
| FR-06 | Users edit their profile | Should | TC-30, TC-31, TC-32, TC-33, TC-34, TC-35, TC-36, TC-37, TC-38, TC-39, TC-40, TC-41, TC-42, TC-43, TC-44 |
| FR-07 | Admin creates staff accounts | Must | TC-45, TC-46, TC-47, TC-48, TC-49, TC-50, TC-51, TC-52, TC-59, TC-60, TC-61, TC-62 |
| NFR-01 | Users see only what they are authorised for | Must | TC-83, TC-84, TC-85, TC-90 |
| NFR-02 | Bad requests cause no server error | Should | TC-86 |
| NFR-03 | Main tasks work by keyboard | Should | TC-87, TC-88 |

## Cases

| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| TC-01 | Sign-up name: empty | Negative | Logged out | Send Sign-up name = "" | Status 400; nothing saved | FR-01 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-01.txt |
| TC-02 | Sign-up name: one character | Boundary | Logged out | Send Sign-up name = "a" | Status 400; nothing saved | FR-01 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-02.txt |
| TC-03 | Sign-up name: minimum | Boundary | Logged out | Send Sign-up name = "aa" | Status 201; value saved exactly as typed | FR-01 | — | Status 201; saved length 2, matches input | Pass | docs/evidence/TC-03.txt |
| TC-04 | Sign-up name: maximum | Boundary | Logged out | Send Sign-up name = "a" repeated 100 times | Status 201; value saved exactly as typed | FR-01 | — | Status 201; saved length 100, matches input | Pass | docs/evidence/TC-04.txt |
| TC-05 | Sign-up name: maximum + 1 | Boundary | Logged out | Send Sign-up name = "a" repeated 101 times | Status 400; nothing saved | FR-01 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-05.txt |
| TC-06 | Sign-up name: with ñ | Functional | Logged out | Send Sign-up name = "Niño Peña" | Status 201; value saved exactly as typed | FR-01 | — | Status 201; saved length 9, matches input | Pass | docs/evidence/TC-06.txt |
| TC-07 | Sign-up name: O'Brien | Functional | Logged out | Send Sign-up name = "O'Brien" | Status 201; value saved exactly as typed | FR-01 | — | Status 201; saved length 7, matches input | Pass | docs/evidence/TC-07.txt |
| TC-08 | Sign-up name: leading/trailing spaces | Functional | Logged out | Send Sign-up name = "  Ana Cruz  " | Status 201; value saved without the outer spaces | FR-01 | — | Status 201; saved length 8, matches input | Pass | docs/evidence/TC-08.txt |
| TC-09 | Report subject: empty | Negative | Logged in as S1 (student) | Send Report subject = "" | Status 400; nothing saved | FR-02 | 1 | Status 400: Subject must be between 1 and 100 characters. | Pass | docs/evidence/TC-09.txt |
| TC-10 | Report subject: one character | Boundary | Logged in as S1 (student) | Send Report subject = "a" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 1, matches input | Pass | docs/evidence/TC-10.txt |
| TC-11 | Report subject: maximum | Boundary | Logged in as S1 (student) | Send Report subject = "a" repeated 100 times | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 100, matches input | Pass | docs/evidence/TC-11.txt |
| TC-12 | Report subject: maximum + 1 | Boundary | Logged in as S1 (student) | Send Report subject = "a" repeated 101 times | Status 400; nothing saved | FR-02 | 1 | Status 400: Subject must be between 1 and 100 characters. | Pass | docs/evidence/TC-12.txt |
| TC-13 | Report subject: with ñ | Functional | Logged in as S1 (student) | Send Report subject = "Niño Peña" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 9, matches input | Pass | docs/evidence/TC-13.txt |
| TC-14 | Report subject: O'Brien | Functional | Logged in as S1 (student) | Send Report subject = "O'Brien" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 7, matches input | Pass | docs/evidence/TC-14.txt |
| TC-15 | Report subject: leading/trailing spaces | Functional | Logged in as S1 (student) | Send Report subject = "  Ana Cruz  " | Status 201; value saved without the outer spaces | FR-02 | 1 | Status 201; saved length 8, matches input | Pass | docs/evidence/TC-15.txt |
| TC-16 | Report message: empty | Negative | Logged in as S1 (student) | Send Report message = "" | Status 400; nothing saved | FR-02 | 1 | Status 400: Message must be between 1 and 800 characters. | Pass | docs/evidence/TC-16.txt |
| TC-17 | Report message: one character | Boundary | Logged in as S1 (student) | Send Report message = "a" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 1, matches input | Pass | docs/evidence/TC-17.txt |
| TC-18 | Report message: maximum | Boundary | Logged in as S1 (student) | Send Report message = "a" repeated 800 times | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 800, matches input | Pass | docs/evidence/TC-18.txt |
| TC-19 | Report message: maximum + 1 | Boundary | Logged in as S1 (student) | Send Report message = "a" repeated 801 times | Status 400; nothing saved | FR-02 | 1 | Status 400: Message must be between 1 and 800 characters. | Pass | docs/evidence/TC-19.txt |
| TC-20 | Report message: with ñ | Functional | Logged in as S1 (student) | Send Report message = "Niño Peña" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 9, matches input | Pass | docs/evidence/TC-20.txt |
| TC-21 | Report message: O'Brien | Functional | Logged in as S1 (student) | Send Report message = "O'Brien" | Status 201; value saved exactly as typed | FR-02 | 1 | Status 201; saved length 7, matches input | Pass | docs/evidence/TC-21.txt |
| TC-22 | Report message: leading/trailing spaces | Functional | Logged in as S1 (student) | Send Report message = "  Ana Cruz  " | Status 201; value saved without the outer spaces | FR-02 | 1 | Status 201; saved length 8, matches input | Pass | docs/evidence/TC-22.txt |
| TC-23 | Comment: empty | Negative | Logged in as S1 (student); a public report exists | Send Comment = "" | Status 400; nothing saved | FR-05 | — | Status 400: Comment must be between 1 and 500 characters. | Pass | docs/evidence/TC-23.txt |
| TC-24 | Comment: one character | Boundary | Logged in as S1 (student); a public report exists | Send Comment = "a" | Status 201; value saved exactly as typed | FR-05 | — | Status 201; saved length 1, matches input | Pass | docs/evidence/TC-24.txt |
| TC-25 | Comment: maximum | Boundary | Logged in as S1 (student); a public report exists | Send Comment = "a" repeated 500 times | Status 201; value saved exactly as typed | FR-05 | — | Status 201; saved length 500, matches input | Pass | docs/evidence/TC-25.txt |
| TC-26 | Comment: maximum + 1 | Boundary | Logged in as S1 (student); a public report exists | Send Comment = "a" repeated 501 times | Status 400; nothing saved | FR-05 | — | Status 400: Comment must be between 1 and 500 characters. | Pass | docs/evidence/TC-26.txt |
| TC-27 | Comment: with ñ | Functional | Logged in as S1 (student); a public report exists | Send Comment = "Niño Peña" | Status 201; value saved exactly as typed | FR-05 | — | Status 201; saved length 9, matches input | Pass | docs/evidence/TC-27.txt |
| TC-28 | Comment: O'Brien | Functional | Logged in as S1 (student); a public report exists | Send Comment = "O'Brien" | Status 201; value saved exactly as typed | FR-05 | — | Status 201; saved length 7, matches input | Pass | docs/evidence/TC-28.txt |
| TC-29 | Comment: leading/trailing spaces | Functional | Logged in as S1 (student); a public report exists | Send Comment = "  Ana Cruz  " | Status 201; value saved without the outer spaces | FR-05 | — | Status 201; saved length 8, matches input | Pass | docs/evidence/TC-29.txt |
| TC-30 | Profile name: empty | Negative | Logged in as S2 (student) | Send Profile name = "" | Status 400; nothing saved | FR-06 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-30.txt |
| TC-31 | Profile name: one character | Boundary | Logged in as S2 (student) | Send Profile name = "a" | Status 400; nothing saved | FR-06 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-31.txt |
| TC-32 | Profile name: minimum | Boundary | Logged in as S2 (student) | Send Profile name = "aa" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 2, matches input | Pass | docs/evidence/TC-32.txt |
| TC-33 | Profile name: maximum | Boundary | Logged in as S2 (student) | Send Profile name = "a" repeated 100 times | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 100, matches input | Pass | docs/evidence/TC-33.txt |
| TC-34 | Profile name: maximum + 1 | Boundary | Logged in as S2 (student) | Send Profile name = "a" repeated 101 times | Status 400; nothing saved | FR-06 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-34.txt |
| TC-35 | Profile name: with ñ | Functional | Logged in as S2 (student) | Send Profile name = "Niño Peña" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 9, matches input | Pass | docs/evidence/TC-35.txt |
| TC-36 | Profile name: O'Brien | Functional | Logged in as S2 (student) | Send Profile name = "O'Brien" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 7, matches input | Pass | docs/evidence/TC-36.txt |
| TC-37 | Profile name: leading/trailing spaces | Functional | Logged in as S2 (student) | Send Profile name = "  Ana Cruz  " | Status 200; value saved without the outer spaces | FR-06 | — | Status 200; saved length 8, matches input | Pass | docs/evidence/TC-37.txt |
| TC-38 | Profile department: empty | Negative | Logged in as S2 (student) | Send Profile department = "" | Status 400; nothing saved | FR-06 | — | Status 400: Department must be between 1 and 120 characters. | Pass | docs/evidence/TC-38.txt |
| TC-39 | Profile department: one character | Boundary | Logged in as S2 (student) | Send Profile department = "a" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 1, matches input | Pass | docs/evidence/TC-39.txt |
| TC-40 | Profile department: maximum | Boundary | Logged in as S2 (student) | Send Profile department = "a" repeated 120 times | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 120, matches input | Pass | docs/evidence/TC-40.txt |
| TC-41 | Profile department: maximum + 1 | Boundary | Logged in as S2 (student) | Send Profile department = "a" repeated 121 times | Status 400; nothing saved | FR-06 | — | Status 400: Department must be between 1 and 120 characters. | Pass | docs/evidence/TC-41.txt |
| TC-42 | Profile department: with ñ | Functional | Logged in as S2 (student) | Send Profile department = "Niño Peña" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 9, matches input | Pass | docs/evidence/TC-42.txt |
| TC-43 | Profile department: O'Brien | Functional | Logged in as S2 (student) | Send Profile department = "O'Brien" | Status 200; value saved exactly as typed | FR-06 | — | Status 200; saved length 7, matches input | Pass | docs/evidence/TC-43.txt |
| TC-44 | Profile department: leading/trailing spaces | Functional | Logged in as S2 (student) | Send Profile department = "  Ana Cruz  " | Status 200; value saved without the outer spaces | FR-06 | — | Status 200; saved length 8, matches input | Pass | docs/evidence/TC-44.txt |
| TC-45 | Staff account name: empty | Negative | Logged in as Admin | Send Staff account name = "" | Status 400; nothing saved | FR-07 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-45.txt |
| TC-46 | Staff account name: one character | Boundary | Logged in as Admin | Send Staff account name = "a" | Status 400; nothing saved | FR-07 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-46.txt |
| TC-47 | Staff account name: minimum | Boundary | Logged in as Admin | Send Staff account name = "aa" | Status 201; value saved exactly as typed | FR-07 | — | Status 201; saved length 2, matches input | Pass | docs/evidence/TC-47.txt |
| TC-48 | Staff account name: maximum | Boundary | Logged in as Admin | Send Staff account name = "a" repeated 100 times | Status 201; value saved exactly as typed | FR-07 | — | Status 201; saved length 100, matches input | Pass | docs/evidence/TC-48.txt |
| TC-49 | Staff account name: maximum + 1 | Boundary | Logged in as Admin | Send Staff account name = "a" repeated 101 times | Status 400; nothing saved | FR-07 | — | Status 400: Name must be between 2 and 100 characters. | Pass | docs/evidence/TC-49.txt |
| TC-50 | Staff account name: with ñ | Functional | Logged in as Admin | Send Staff account name = "Niño Peña" | Status 201; value saved exactly as typed | FR-07 | — | Status 201; saved length 9, matches input | Pass | docs/evidence/TC-50.txt |
| TC-51 | Staff account name: O'Brien | Functional | Logged in as Admin | Send Staff account name = "O'Brien" | Status 201; value saved exactly as typed | FR-07 | — | Status 201; saved length 7, matches input | Pass | docs/evidence/TC-51.txt |
| TC-52 | Staff account name: leading/trailing spaces | Functional | Logged in as Admin | Send Staff account name = "  Ana Cruz  " | Status 201; value saved without the outer spaces | FR-07 | — | Status 201; saved length 8, matches input | Pass | docs/evidence/TC-52.txt |
| TC-53 | Sign-up password length 0 | Boundary | Logged out | Register with a password of 0 characters | Status 400; no account created | FR-01 | — | Status 400: Password must be between 8 and 128 characters. | Pass | docs/evidence/TC-53.txt |
| TC-54 | Sign-up password length 1 | Boundary | Logged out | Register with a password of 1 characters | Status 400; no account created | FR-01 | — | Status 400: Password must be between 8 and 128 characters. | Pass | docs/evidence/TC-54.txt |
| TC-55 | Sign-up password length 7 | Boundary | Logged out | Register with a password of 7 characters | Status 400; no account created | FR-01 | — | Status 400: Password must be between 8 and 128 characters. | Pass | docs/evidence/TC-55.txt |
| TC-56 | Sign-up password length 8 | Boundary | Logged out | Register with a password of 8 characters | Status 201 | FR-01 | — | Status 201 | Pass | docs/evidence/TC-56.txt |
| TC-57 | Sign-up password length 128 | Boundary | Logged out | Register with a password of 128 characters | Status 201 | FR-01 | — | Status 201 | Pass | docs/evidence/TC-57.txt |
| TC-58 | Sign-up password length 129 | Boundary | Logged out | Register with a password of 129 characters | Status 400; no account created | FR-01 | — | Status 400: Password must be between 8 and 128 characters. | Pass | docs/evidence/TC-58.txt |
| TC-59 | Staff password length 11 | Boundary | Logged in as Admin | Create a staff account with a password of 11 characters | Status 400; no account created | FR-07 | — | Status 400: Password must be between 12 and 128 characters. | Pass | docs/evidence/TC-59.txt |
| TC-60 | Staff password length 12 | Boundary | Logged in as Admin | Create a staff account with a password of 12 characters | Status 201 | FR-07 | — | Status 201 | Pass | docs/evidence/TC-60.txt |
| TC-61 | Staff password length 128 | Boundary | Logged in as Admin | Create a staff account with a password of 128 characters | Status 201 | FR-07 | — | Status 201 | Pass | docs/evidence/TC-61.txt |
| TC-62 | Staff password length 129 | Boundary | Logged in as Admin | Create a staff account with a password of 129 characters | Status 400; no account created | FR-07 | — | Status 400: Password must be between 12 and 128 characters. | Pass | docs/evidence/TC-62.txt |
| TC-63 | Sign-up e-mail: empty | Negative | Logged out | Register with e-mail empty | Status 400; no account created | FR-01 | — | Status 400: A valid email address is required. | Pass | docs/evidence/TC-63.txt |
| TC-64 | Sign-up e-mail: one character | Negative | Logged out | Register with e-mail one character | Status 400; no account created | FR-01 | — | Status 400: A valid email address is required. | Pass | docs/evidence/TC-64.txt |
| TC-65 | Sign-up e-mail: 254 characters | Boundary | Logged out | Register with e-mail 254 characters | Status 201 | FR-01 | — | Status 201 | Pass | docs/evidence/TC-65.txt |
| TC-66 | Sign-up e-mail: 255 characters | Negative | Logged out | Register with e-mail 255 characters | Status 400; no account created | FR-01 | — | Status 400: A valid email address is required. | Pass | docs/evidence/TC-66.txt |
| TC-67 | Sign-up e-mail: with outer spaces | Boundary | Logged out | Register with e-mail with outer spaces | Status 201 | FR-01 | — | Status 201 | Pass | docs/evidence/TC-67.txt |
| TC-68 | Valid log in | Functional | Account S1 exists | Log in as S1 with the correct password | Status 200; S1 is returned | FR-01 | — | Status 200 | Pass | docs/evidence/TC-68.txt |
| TC-69 | Wrong password | Negative | Account S1 exists | Log in with password "Wrong1234" | Status 401; message "The email or password is incorrect." | FR-01 | — | Status 401: The email or password is incorrect. | Pass | docs/evidence/TC-69.txt |
| TC-70 | Duplicate e-mail | Negative | Account S1 exists | Register again with S1's e-mail | Status 409; no second account | FR-01 | — | Status 409: An account with this email already exists. | Pass | docs/evidence/TC-70.txt |
| TC-71 | Invalid category | Negative | Logged in as S1 (student) | Send category = "Parking" | Status 400; nothing saved | FR-02 | 1 | Status 400: Please select a valid feedback category. | Pass | docs/evidence/TC-71.txt |
| TC-72 | Invalid urgency | Negative | Logged in as S1 (student) | Send urgency = "banana" | Status 400; nothing saved | FR-02 | 1 | Status 201 | Fail → DEF-004 | docs/evidence/TC-72.txt |
| TC-73 | Faculty category limit | Security | Logged in as Faculty | Submit a Facilities report | Status 403; nothing saved | FR-04 | — | Status 403: Faculty accounts can submit Academic or Administrative feedback only. | Pass | docs/evidence/TC-73.txt |
| TC-74 | Anonymity kept when author comments | Security | S1 has an anonymous report; logged in as S2 | 1. S1 comments "follow up" 2. S2 opens the comments | Status 200; S1's name is not shown | FR-03 | — | Status 200; author shown as "Anonymous Student" | Pass (retest) | docs/evidence/TC-74.txt |
| TC-75 | Guidance page opens | Functional | Logged in as Guidance | Open /guidance.html (the page the log-in sends Guidance to) | Status 200 | FR-04 | — | Status 200 | Pass (retest) | docs/evidence/TC-75.txt |
| TC-76 | gsu updates Facilities status | Functional | Logged in as gsu; a Facilities report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass | docs/evidence/TC-76.txt |
| TC-77 | gsu updates Cafeteria & Dining status | Functional | Logged in as gsu; a Cafeteria & Dining report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass (retest) | docs/evidence/TC-77.txt |
| TC-78 | gsu updates Campus Safety status | Functional | Logged in as gsu; a Campus Safety report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass (retest) | docs/evidence/TC-78.txt |
| TC-79 | mict updates Technical Support status | Functional | Logged in as mict; a Technical Support report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass | docs/evidence/TC-79.txt |
| TC-80 | guidance updates Guidance & Personal status | Functional | Logged in as guidance; a Guidance & Personal report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass | docs/evidence/TC-80.txt |
| TC-81 | admin updates Academic status | Functional | Logged in as admin; a Academic report exists | Set the status to "In Progress" | Status 200; status saved | FR-04 | — | Status 200 | Pass | docs/evidence/TC-81.txt |
| TC-82 | Upvote toggles off | Functional | Logged in as S1 (student); a public report with 0 votes | Upvote it twice | Vote count is 0 after the second click | FR-05 | — | Status 200; votes = 0 | Pass | docs/evidence/TC-82.txt |
| TC-83 | S2 cannot read a confidential report | Security | S1 has a Guidance & Personal report; logged in as S2 | Open its comments by id | Status 404 | NFR-01 | — | Status 404: Feedback not found. | Pass | docs/evidence/TC-83.txt |
| TC-84 | Admin cannot read a confidential report | Security | S1 has a Guidance & Personal report; logged in as Admin | Open its comments by id | Status 404 | NFR-01 | — | Status 404: Feedback not found. | Pass | docs/evidence/TC-84.txt |
| TC-85 | Student cannot use the admin list | Security | Logged in as S1 (student) | Open /api/admin/feedback | Status 403 | NFR-01 | — | Status 403: Administrator access is required. | Pass | docs/evidence/TC-85.txt |
| TC-86 | Malformed session cookie | Negative | Logged out | Send cookie safe_session=% to /api/auth/me | Status 200 with user null | NFR-02 | — | Status 500: An unexpected server error occurred. | Fail → DEF-005 | docs/evidence/TC-86.txt |
| TC-90 | Missing CSRF token | Security | Logged in as S1 (student) | Send a report without the X-CSRF-Token header | Status 403; nothing saved | NFR-01 | 3 | Status 403 | Pass | docs/evidence/TC-90.txt |
| TC-87 | Submit a report without a mouse | Accessibility | Logged in as S1 (student) | Using only Tab, Shift+Tab, Space and Enter, submit a Facilities report | Report is submitted and focus is visible on every control | NFR-03 | — | Report submitted by keyboard only; focus visible | Pass | docs/evidence/TC-87.png |
| TC-88 | Log in without a mouse | Accessibility | Account S1 exists | Using only the keyboard, log in from /onboarding.html | Portal opens and focus is visible on every control | NFR-03 | — | Logged in by keyboard only; focus visible | Pass | docs/evidence/TC-88.png |
| TC-89 | Typed values kept after rejection | Negative | Logged out | Sign up with name "Test User", an e-mail already registered, password "Password123" | Error is shown and all typed values remain | FR-01 | — | Error says the account already exists; typed values remain | Pass | docs/evidence/TC-89.png |

Peer check (step 6): case ___ run cold by ___ on ___.
