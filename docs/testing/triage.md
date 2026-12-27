# Triage

## Part 1: Triage exercise (16-hour window)

| Order | ID | Severity | Priority | Hours | Running total |
|---|---|---|---|---|---|
| 1 | H-01 | Critical | P1 | 2 | 2 |
| 2 | H-04 | Critical | P1 | 1 | 3 |
| 3 | H-11 | Critical | P1 | 1 | 4 |
| 4 | H-05 | Major | P1 | 2 | 6 |
| 5 | H-10 | Major | P1 | 0.5 | 6.5 |
| 6 | H-07 | Major | P2 | 1.5 | 8.0 |
| 7 | H-12 | Minor | P2 | 1 | 9.0 |
| 8 | H-06 | Major | P2 | 1.5 | 10.5 |
| 9 | H-14 | Major | P2 | 2 | 12.5 |
| 10 | H-13 | Minor | P3 | 1 | 13.5 |
| 11 | H-02 | Trivial | P3 | 0.25 | 13.75 |
| 12 | H-08 | Minor | P3 | 2 | 15.75 |

**--- Cut line: 15.75 of 16 hours used ---**

### Deferred

| ID | Severity | Priority | Hours | Justification |
|---|---|---|---|---|
| H-09 | Major | P3 | 4 | The queue is slow but still loads, and 4 hours would displace several user-facing fixes. |
| H-03 | Major | P3 | 3 | Only the office head uses the report, at month end, assuming the showcase does not fall then. |
| H-15 | Minor | P4 | 5 | The feature is planned for next semester and is not shown at the showcase. |

### Known issues

- H-09: the staff queue takes about 9 seconds with 500 requests (NFR-01 requires 2).
- H-03: the monthly report returns an error for a month with no requests.
- H-15: bulk import fails for files over 1,000 rows.

## Part 2: Our own defects

| Order | ID | Severity | Priority | Decision |
|---|---|---|---|---|
| 1 | DEF-001 | Critical | P1 | Fix |
| 2 | DEF-002 | Major | P1 | Fix |
| 3 | DEF-003 | Major | P1 | Fix |
| 4 | DEF-004 | Minor | P3 | Defer |
| 5 | DEF-005 | Minor | P3 | Defer |

- DEF-004 deferred: the app's own buttons only send preset values; only a hand-made request can send another.
- DEF-005 deferred: it only affects a request with a damaged cookie and exposes no data.

### Known issues

- DEF-004: the server accepts any urgency value.
- DEF-005: a malformed session cookie returns a 500 error.

## Update, 2026-12-28

DEF-004 was deferred because it seemed harmless. A later security check showed that the accepted value could carry script into the Admin and GSU pages (DEF-006, Critical, P1). Both are now fixed. DEF-005 stays deferred (P3).
