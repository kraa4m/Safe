\# Mutation Check



\## M1

\- Change: lib/validation.js: `text.length < 1` changed to `< 0`

\- Failing tests: message of 0 characters; subject of only spaces; rejects an empty subject with 400



!\[M1](../evidence/M1.png)

!\[M1 second screenshot](../evidence/M1-2.png)



\## M2

\- Change: app.js: ownership check replaced with `if (false)`

\- Failing test: student 2 cannot read the private report of student 1



!\[M2](../evidence/M2.png)



\## M3

\- Change: app.js: admin role check removed

\- Failing test: refuses a student the admin reports with 403



!\[M3](../evidence/M3.png)

