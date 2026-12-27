const { randomBytes, scryptSync } = require('node:crypto');
const mysql = require('mysql2/promise');

module.exports = async function setup() {
    if (process.env.DB_NAME !== 'cspc_safe_test') {
        throw new Error(`Refusing to reset ${process.env.DB_NAME}: tests must use cspc_safe_test`);
    }
    const server = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });
    await server.query('DROP DATABASE IF EXISTS cspc_safe_test');

    const { initializeDatabase, closeDatabase } = require('../../app');
    await initializeDatabase(); // creates the database and tables
    await closeDatabase();

    await server.query('USE cspc_safe_test');
    const users = [
        ['00000000-0000-0000-0000-000000000001', 'Ana Reyes', 's1@example.com', 'user'],
        ['00000000-0000-0000-0000-000000000002', 'Marco Cruz', 's2@example.com', 'user'],
        ['00000000-0000-0000-0000-000000000003', 'Test Admin', 'admin@example.com', 'admin']
    ];
    for (const [id, name, email, role] of users) {
        const salt = randomBytes(16);
        const hash = scryptSync('test-password', salt, 64);
        await server.execute(
            `INSERT INTO users (id, name, email, role, salt, password_hash, created_at)
             VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [id, name, email, role, salt.toString('hex'), hash.toString('hex')]
        );
    }
    // A private report owned by student 1, used by the cross-account test.
    await server.query(
        `INSERT INTO feedback (id, user_id, author_name, subject, message, category, urgency, status, is_confidential, created_at)
         VALUES ('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Ana Reyes',
                 'Private concern', 'Invented test message', 'Guidance & Personal', 'Normal', 'Just Submitted', TRUE, NOW())`
    );
    await server.end();
};
