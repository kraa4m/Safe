const { app, initializeDatabase, closeDatabase, PORT, DB_NAME, DB_HOST, DB_PORT } = require('./app');

initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`CSPC S.A.F.E. server listening on http://localhost:${PORT}`);
        console.log(`Connected to MySQL database "${DB_NAME}" at ${DB_HOST}:${DB_PORT}`);
    });
}).catch(async error => {
    console.error('Unable to initialize S.A.F.E.:', error);
    await closeDatabase();
    process.exitCode = 1;
});
