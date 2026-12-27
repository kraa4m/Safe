# Accessibility and gender-fair review: CSPC S.A.F.E.

- **Submitted by:** Clariz Leron
- **Date:** 2026-12-28
- **AI use:** Claude ran these tests, made the CSS fixes and drafted this report.
- **Environment:** Linux, Playwright Chromium, 1280×720, axe-core 4.10.2 (WCAG 2 A and AA rules)
- **Scope:** landing page (/onboarding.html) and student dashboard (/index.html). Staff pages and pop-up forms were not tested.

## Four manual-type tests (run by script, screenshots checked)

| Test | Before | After |
|---|---|---|
| Keyboard only (Tab order) | Controls reached on both pages | Same |
| Focus visibility | Fail on dashboard: search box, Save Draft and Submit had no clear focus indicator (A11Y-01) | Outline shown |
| 200% zoom (640×360 viewport) | No horizontal scrolling | Same |
| Greyscale | Text and buttons still readable | Not changed by the fixes |

## Automated report (axe)

| Page | Before | After |
|---|---|---|
| Landing | 0 violations | 0 violations |
| Dashboard | color-contrast, serious, 3 elements: character counter, privacy note, Submit button (A11Y-02) | 0 violations |

## Fixes (end of style.css)

- **A11Y-01:** added a visible focus outline.
- **A11Y-02:** darker text colour for the counter and note; darker Submit button.

## Gender-fair and inclusive review

- Searched the HTML and JavaScript files for gendered words (such as he, she, his, her, chairman, male, female, sex, gender, sir, ma'am). No matches.
- The sign-up data checked in this test (name, e-mail, password) does not ask for sex or gender.
- No wording changes were needed.

## Observation (not changed)

Reloading the dashboard logs the user out, because the page sends a log-out request when it is left. This is in the code on purpose, but it may surprise users.

## Screenshots

| View | Before | After |
|---|---|---|
| landing, normal | ![before](../../evidence/a11y/before/landing-normal.png) | ![after](../../evidence/a11y/after/landing-normal.png) |
| landing, focus | ![before](../../evidence/a11y/before/landing-focus.png) | ![after](../../evidence/a11y/after/landing-focus.png) |
| landing, zoom200 | ![before](../../evidence/a11y/before/landing-zoom200.png) | ![after](../../evidence/a11y/after/landing-zoom200.png) |
| landing, greyscale | ![before](../../evidence/a11y/before/landing-greyscale.png) | ![after](../../evidence/a11y/after/landing-greyscale.png) |
| dashboard, normal | ![before](../../evidence/a11y/before/dashboard-normal.png) | ![after](../../evidence/a11y/after/dashboard-normal.png) |
| dashboard, focus | ![before](../../evidence/a11y/before/dashboard-focus.png) | ![after](../../evidence/a11y/after/dashboard-focus.png) |
| dashboard, zoom200 | ![before](../../evidence/a11y/before/dashboard-zoom200.png) | ![after](../../evidence/a11y/after/dashboard-zoom200.png) |
| dashboard, greyscale | ![before](../../evidence/a11y/before/dashboard-greyscale.png) | ![after](../../evidence/a11y/after/dashboard-greyscale.png) |
