# Database schema

Our `initializeDatabase()` function in `app.js` creates the database, tables,
indexes, and foreign keys at startup. It also adds the `users.role`,
`comments.is_admin`, and `feedback.is_confidential` columns to older databases
when they are missing. Our tables use InnoDB with `utf8mb4` and
`utf8mb4_unicode_ci`.

In our schema, `NOT NULL` columns are required. `DATETIME(3)` stores date and
time with millisecond precision. `BOOLEAN` is a MySQL alias for `TINYINT(1)`.

The retention descriptions below reflect what our application currently
does; they are not a formal data-retention policy.

## Column reference

### `users`

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `users.id` | `CHAR(36)` | Unique account identifier | Yes | Retained until manually removed; no account-deletion endpoint |
| `users.name` | `VARCHAR(100)` | Account holder's display name | Yes | Retained with the account |
| `users.email` | `VARCHAR(254)` | Unique sign-in identity | Yes | Retained with the account |
| `users.department` | `VARCHAR(120)` | Account's department or office | Yes | Retained with the account |
| `users.role` | `VARCHAR(20)` | Determines the account's permissions and portal | Yes | Retained with the account |
| `users.salt` | `CHAR(32)` | Salt used to derive the password hash | Yes | Retained with the account |
| `users.password_hash` | `CHAR(128)` | Derived password verifier; not the plaintext password | Yes | Retained with the account |
| `users.created_at` | `DATETIME(3)` | Account creation time | Yes | Retained with the account |

### `sessions`

`token_hash` stores the SHA-256 hash of the session token, not the raw token.
`expires_at` is Unix time in milliseconds.

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `sessions.token_hash` | `CHAR(64)` | Session lookup key and primary key | Yes | Removed on logout or expired-session cleanup |
| `sessions.user_id` | `CHAR(36)` | Account that owns the session; foreign key to `users.id` | Yes | Removed with the session or owning account |
| `sessions.expires_at` | `BIGINT` | Session expiration time | Yes | Removed with the session; expired rows are cleaned up when a new session is created |

Index: `idx_sessions_expiration` on `expires_at`.

### `feedback`

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `feedback.id` | `CHAR(36)` | Unique report identifier | Yes | No automatic expiry; retained until manually removed or its user is deleted |
| `feedback.user_id` | `CHAR(36)` | Submitting account; foreign key to `users.id` | Yes | Removed with the report; cascades if the account is deleted |
| `feedback.author_name` | `VARCHAR(100)` | Author name used for display when not anonymous | Yes | Retained with the report |
| `feedback.anonymous` | `BOOLEAN` | Indicates whether the author is hidden in public display | Yes | Retained with the report; defaults to `FALSE` |
| `feedback.subject` | `VARCHAR(100)` | Report title | Yes | Retained with the report |
| `feedback.message` | `VARCHAR(800)` | Report details | Yes | Retained with the report |
| `feedback.category` | `VARCHAR(40)` | Determines report type and office routing | Yes | Retained with the report |
| `feedback.urgency` | `VARCHAR(20)` | Report urgency level | Yes | Retained with the report |
| `feedback.status` | `VARCHAR(40)` | Current report status | Yes | Retained with the report |
| `feedback.is_confidential` | `BOOLEAN` | Restricts visibility for private reports | Yes | Retained with the report; defaults to `FALSE` |
| `feedback.created_at` | `DATETIME(3)` | Report creation time | Yes | Retained with the report |

Index: `idx_feedback_created` on `created_at`.

### `votes`

The composite primary key (`feedback_id`, `user_id`) permits one vote per
account per report.

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `votes.feedback_id` | `CHAR(36)` | Voted report; foreign key to `feedback.id` and part of the primary key | Yes | Removed when the vote is withdrawn or the report is deleted |
| `votes.user_id` | `CHAR(36)` | Voting account; foreign key to `users.id` and part of the primary key | Yes | Removed when the vote is withdrawn or the account is deleted |

### `comments`

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `comments.id` | `CHAR(36)` | Unique comment identifier | Yes | No automatic expiry; retained until its report or account is deleted |
| `comments.feedback_id` | `CHAR(36)` | Related report; foreign key to `feedback.id` | Yes | Removed with the report |
| `comments.user_id` | `CHAR(36)` | Comment author; foreign key to `users.id` | Yes | Removed with the report or if the account is deleted |
| `comments.author_name` | `VARCHAR(100)` | Name displayed for the comment | Yes | Retained with the comment |
| `comments.message` | `VARCHAR(500)` | Reply or discussion text | Yes | Retained with the comment |
| `comments.is_admin` | `BOOLEAN` | Indicates an office/staff reply for display | Yes | Retained with the comment; defaults to `FALSE` |
| `comments.created_at` | `DATETIME(3)` | Comment creation time | Yes | Retained with the comment |

Index: `idx_comments_feedback_created` on (`feedback_id`, `created_at`).

### `notifications`

This table is created at startup, but current application code has no
notification read/write handlers.

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `notifications.id` | `CHAR(36)` | Unique notification identifier | Yes | No automatic cleanup is defined |
| `notifications.user_id` | `CHAR(36)` | Intended recipient; foreign key to `users.id` | Yes | Removed if the account is deleted |
| `notifications.feedback_id` | `CHAR(36)` | Related report; foreign key to `feedback.id` | Yes | Removed if the report is deleted |
| `notifications.type` | `VARCHAR(20)` | Notification type | Yes | No automatic cleanup is defined |
| `notifications.detail` | `VARCHAR(500)` | Notification detail text | Yes | No automatic cleanup is defined |
| `notifications.is_read` | `BOOLEAN` | Indicates whether the notification was read | Yes | No automatic cleanup is defined; defaults to `FALSE` |
| `notifications.created_at` | `DATETIME(3)` | Notification creation time | Yes | No automatic cleanup is defined |

Index: `idx_notifications_user_created` on (`user_id`, `created_at`).

### `technical_tickets`

This table is created at startup; current application routes use `feedback`
for Technical Support submissions.

| Table.column | Type | Purpose | Required | Retention |
|---|---|---|---|---|
| `technical_tickets.id` | `CHAR(36)` | Unique ticket identifier | Yes | No automatic cleanup is defined |
| `technical_tickets.user_id` | `CHAR(36)` | Submitting account; foreign key to `users.id` | Yes | Removed if the account is deleted |
| `technical_tickets.author_name` | `VARCHAR(100)` | Submitter name for display | Yes | No automatic cleanup is defined |
| `technical_tickets.subject` | `VARCHAR(100)` | Ticket title | Yes | No automatic cleanup is defined |
| `technical_tickets.message` | `VARCHAR(800)` | Ticket details | Yes | No automatic cleanup is defined |
| `technical_tickets.status` | `VARCHAR(20)` | Ticket status | Yes | No automatic cleanup is defined; defaults to `'Open'` |
| `technical_tickets.created_at` | `DATETIME(3)` | Ticket creation time | Yes | No automatic cleanup is defined |

Index: `idx_technical_tickets_created` on `created_at`.

## Relationships and delete behavior

- Sessions, feedback, votes, comments, notifications, and technical tickets
  reference `users.id`.
- Votes, comments, and notifications reference `feedback.id`.
- Foreign keys use `ON DELETE CASCADE`, so deleting a referenced user or
  feedback row deletes dependent rows.
- Votes can also be explicitly removed when a user withdraws a vote. Expired
  sessions are cleaned up when a new session is created.

See [architecture.md](architecture.md) for the application components and
request flow.
