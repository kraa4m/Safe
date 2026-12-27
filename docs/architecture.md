# Architecture

```mermaid
flowchart LR
  B[Browser] --> R[Routes in app.js]
  R --> M[Data queries in app.js]
  M --> D[(MySQL)]
  R --> V[HTML views rendered by EJS]
  V --> B
```

The HTML pages, their CSS and browser JavaScript are in the root folder. `app.js` holds the routes and database queries; there is no separate models folder. `server.js` starts the app. `lib/` holds CSRF protection and validation. `tests/` holds automated tests, `images/` the logo, and `docs/` the project documents.
