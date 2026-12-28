# Architecture

## Runtime

```text
                    +-----------------------+
                    | Browser               |
                    | HTML / CSS / JS       |
                    +-----------+-----------+
                                | HTTPS in deployment
                    +-----------+-----------+
                    |                       |
              page requests          JSON API requests
                    |                       |
                    v                       v
       +--------------------------------------------+
       | Express app (app.js)                       |
       | page routes - role checks - API handlers   |
       | CSRF middleware - input validation         |
       +------------+-------------------+-----------+
                    |                   |
        EJS renders root HTML     parameterized SQL
             templates               via mysql2
                    |                   |
                    v                   v
       +------------------------+  +-----------------------+
       | HTML response          |  | MySQL / MariaDB       |
       +-----------+------------+  | application tables    |
                   |               +-----------------------+
                   |
                   v
                Browser
```

Our `server.js` initializes the database before listening for requests. Our
Express app in `app.js` renders root HTML files with EJS, serves an allowlist
of static assets, and handles JSON API requests. The browser pages and their
JavaScript call those APIs; we use `mysql2` to store application data.

## Authentication and data flow

- Students register through our authentication API. Administrators create
  faculty and office accounts; we can also provision administrator and GSU
  accounts from environment variables at startup.
- At login, we create a session with a random token and store its SHA-256 hash
  in `sessions`. The browser receives the token in a cookie. We remove expired
  session rows when a new session is created.
- Our page routes check the signed-in role before rendering protected pages.
  Our API handlers also check authentication, role, report ownership, and
  confidentiality.
- `lib/csrf.js` protects non-safe HTTP methods. We HMAC-bind CSRF tokens to
  the current session or anonymous visitor.
- We store feedback in `feedback`, votes in `votes`, and discussion replies
  in `comments`. We restrict Guidance & Personal feedback to its author and
  Guidance Office staff.

In our repository, the root contains `server.js`, `app.js`, the role-specific
HTML pages, and browser JavaScript and CSS. We keep CSRF protection and input
validation in `lib/`, the application logo in `images/`, Vitest and Supertest
tests and helpers in `tests/`, and project, deployment, and testing
documentation in `docs/`. We do not have separate `models/` or `views/`
directories: `app.js` contains our route handlers and parameterized SQL
queries, and EJS renders our root-level HTML page templates.

The database tables and relationships are documented in [schema.md](schema.md).
