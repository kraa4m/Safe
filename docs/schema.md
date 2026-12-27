# Database schema

Created by `initializeDatabase()` in `app.js`.

## users
Accounts. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| id | CHAR(36) | Yes |
| name | VARCHAR(100) | Yes |
| email | VARCHAR(254) | Yes |
| department | VARCHAR(120) | Yes |
| role | VARCHAR(20) | Yes |
| salt | CHAR(32) | Yes |
| password_hash | CHAR(128) | Yes |
| created_at | DATETIME(3) | Yes |

## sessions
Logged-in sessions. Retention: no automatic deletion (expired sessions are removed at the next login).

| Column | Type | Required |
|---|---|---|
| token_hash | CHAR(64) | Yes |
| user_id | CHAR(36) | Yes |
| expires_at | BIGINT | Yes |

## feedback
Submitted reports. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| id | CHAR(36) | Yes |
| user_id | CHAR(36) | Yes |
| author_name | VARCHAR(100) | Yes |
| anonymous | BOOLEAN | Yes |
| subject | VARCHAR(100) | Yes |
| message | VARCHAR(800) | Yes |
| category | VARCHAR(40) | Yes |
| urgency | VARCHAR(20) | Yes |
| status | VARCHAR(40) | Yes |
| is_confidential | BOOLEAN | Yes |
| created_at | DATETIME(3) | Yes |

## votes
One vote per user per report. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| feedback_id | CHAR(36) | Yes |
| user_id | CHAR(36) | Yes |

## comments
Replies on reports. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| id | CHAR(36) | Yes |
| feedback_id | CHAR(36) | Yes |
| user_id | CHAR(36) | Yes |
| author_name | VARCHAR(100) | Yes |
| message | VARCHAR(500) | Yes |
| is_admin | BOOLEAN | Yes |
| created_at | DATETIME(3) | Yes |

## notifications
User alerts. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| id | CHAR(36) | Yes |
| user_id | CHAR(36) | Yes |
| feedback_id | CHAR(36) | Yes |
| type | VARCHAR(20) | Yes |
| detail | VARCHAR(500) | Yes |
| is_read | BOOLEAN | Yes |
| created_at | DATETIME(3) | Yes |

## technical_tickets
Technical support tickets. Retention: no automatic deletion.

| Column | Type | Required |
|---|---|---|
| id | CHAR(36) | Yes |
| user_id | CHAR(36) | Yes |
| author_name | VARCHAR(100) | Yes |
| subject | VARCHAR(100) | Yes |
| message | VARCHAR(800) | Yes |
| status | VARCHAR(20) | Yes |
| created_at | DATETIME(3) | Yes |
