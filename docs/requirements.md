# Requirements - CSPC S.A.F.E.

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | A student can register and log in with an e-mail address and a password of 8 to 128 characters. | Must |
| FR-02 | A user can submit feedback with a subject (1-100 characters), a message (1-800 characters), a category and an urgency. | Must |
| FR-03 | An anonymous report never shows its author's name to other users. | Must |
| FR-04 | Each office can open its page and update the status of reports in its own categories. | Must |
| FR-05 | Users can upvote reports and comment on them (1-500 characters). | Should |
| FR-06 | A user can edit their profile name, e-mail address and department. | Should |
| FR-07 | An administrator can create staff accounts with a password of 12 to 128 characters. | Must |
| FR-08 | A student can search dashboard and community suggestions by subject or category. | Should |
| FR-09 | Users receive in-portal notifications when their feedback status changes or another user comments, and can mark notifications as read. | Should |
| NFR-01 | Users can see and change only what their role allows, and requests without a valid CSRF token are refused. | Must |
| NFR-02 | An invalid request is refused without a server error. | Should |
| NFR-03 | Logging in and submitting a report can be done with the keyboard alone, with visible focus. | Should |
