# AI-Assisted Development Log

| # | Date | AI tool | What was asked | What the AI produced | Files | How we checked it |
|---|---|---|---|---|---|---|
| 1 | Dec 27, 2026 | Claude | Set up automated tests | app.js/server.js split, validation function, 12 unit and 8 route tests | app.js, server.js, lib/validation.js, tests/ | Ran npm test: 20 passed |
| 2 | Dec 27, 2026 | Claude | Mutation check steps | Three deliberate breaks to try | docs/testing/mutation-check.md | We made each change, saw tests fail, and restored the code |
| 3 | Dec 27, 2026 | Claude | Add CSRF protection | Token check, browser script, one more route test | lib/csrf.js, csrf.js, HTML pages, tests/ | Ran npm test: 21 passed |
| 4 | Dec 27, 2026 | Claude | Inspect Campus Voice | Findings, evidence and report draft | docs/testing/inspection-report.md | Added our group's roles to the report |
| 5 | Dec 28, 2026 | Claude | Accessibility tests and gender-fair wording check | Ran axe, keyboard, focus, 200% zoom and greyscale tests; CSS fixes; report | style.css, docs/testing/accessibility-report.md, docs/evidence/a11y/ | Claude ran the tests before and after the fixes; group review pending |
| 6 | Dec 28, 2026 | Claude | Prepare Lab 3 | DB_SSL support, dependency fixes, .env.example, README and documents, user guide screenshots | app.js, package files, docs/ | Claude ran npm test (21 passed); group review pending |

| 7 | Dec 28, 2026 | Claude | Prepare Lab 1.4 | Security check, fix for DEF-006 and DEF-004, four new tests, Round 2 document templates | lib/validation.js, admin.js, gsu.js, tests/, docs/ | Claude ran npm test (25 passed) and a browser check; group review pending |
