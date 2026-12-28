require('dotenv').config();

const path = require('node:path');
const {
    randomBytes,
    randomUUID,
    scrypt: scryptCallback,
    createHash,
    timingSafeEqual
} = require('node:crypto');
const { promisify } = require('node:util');
const express = require('express');
const ejs = require('ejs');
const mysql = require('mysql2/promise');
const { validateFeedback } = require('./lib/validation');
const { csrfProtection } = require('./lib/csrf');

const scrypt = promisify(scryptCallback);
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = Number(process.env.DB_PORT) || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'cspc_safe';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim().toLowerCase() : '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const GSU_EMAIL = process.env.GSU_EMAIL ? process.env.GSU_EMAIL.trim().toLowerCase() : '';
const GSU_PASSWORD = process.env.GSU_PASSWORD || '';
// Managed databases often require TLS (DB_SSL=true).
const DB_SSL_OPTION = process.env.DB_SSL === 'true' ? { ssl: {} } : {};
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

if (!/^[a-zA-Z0-9_]{1,64}$/.test(DB_NAME)) {
    throw new Error('DB_NAME must contain 1-64 letters, numbers, or underscores.');
}

const CATEGORIES = new Set([
    'Facilities',
    'Academic',
    'Administrative',
    'Student Life',
    'Cafeteria & Dining',
    'Campus Safety',
    'Technical Support',
    'Guidance & Personal'
]);
const SENSITIVE_CATEGORIES = new Set(['Guidance & Personal', 'Sensitive / Personal']);

// One account per stakeholder office. Students self-register with the default 'user' role.
const STAFF_ROLES = new Set(['admin', 'mict', 'guidance', 'gsu']);
const ROLE_LABELS = {
    user: 'Student',
    faculty: 'Faculty',
    admin: 'School Administration',
    mict: 'MICT & ICTU',
    guidance: 'Guidance Office',
    gsu: 'General Service Unit'
};
// Which office receives each category. Guidance categories are always private.
const CATEGORY_OWNER = {
    'Facilities': 'gsu',
    'Academic': 'admin',
    'Administrative': 'admin',
    'Student Life': 'admin',
    'Cafeteria & Dining': 'gsu',
    'Campus Safety': 'gsu',
    'Technical Support': 'mict',
    'Technical / System': 'mict',
    'Guidance & Personal': 'guidance',
    'Sensitive / Personal': 'guidance'
};
const STAKEHOLDER_ACCOUNTS = [
    { role: 'faculty', prefix: 'FACULTY', name: 'CSPC Faculty', department: 'CSPC Faculty', email: 'faculty@cspc.edu.ph' },
    { role: 'mict', prefix: 'MICT', name: 'MICT & ICTU', department: 'MICT & ICTU', email: 'mict@cspc.edu.ph' },
    { role: 'guidance', prefix: 'GUIDANCE', name: 'Guidance Office', department: 'Guidance Office', email: 'guidance@cspc.edu.ph' },
    { role: 'gsu', prefix: 'GSU', name: 'General Service Unit', department: 'General Service Unit', email: 'gsu@cspc.edu.ph' }
];

// Dedicated pages per role. The server only serves them to the matching role.
const ROLE_PAGES = {
    '/faculty.html': 'faculty',
    '/guidance.html': 'guidance'
};

function roleHome(user) {
    if (user && user.role === 'faculty') return '/faculty.html';
    if (user && user.role === 'guidance') return '/guidance.html';
    if (user && user.role === 'admin') return '/admin.html';
    if (user && user.role === 'gsu') return '/gsu.html';
    if (user && user.role === 'mict') return '/stakeholder.html';
    return '/index.html';
}

function canHandle(user, category) {
    if (!user || !STAFF_ROLES.has(user.role)) return false;
    if (user.role === 'admin') return !SENSITIVE_CATEGORIES.has(category);
    return CATEGORY_OWNER[category] === user.role;
}

function canView(user, item) {
    if (!item.is_confidential && !SENSITIVE_CATEGORIES.has(item.category)) return true;
    if (!user) return false;
    return item.user_id === user.id || user.role === 'guidance';
}

let pool;

function sendJson(response, status, data, headers = {}) {
    response.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        ...headers
    });
    response.end(JSON.stringify(data));
}

function fail(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function readJson(request) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > 1024 * 1024) throw fail(413, 'Request body is too large.');
        chunks.push(chunk);
    }
    try {
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
        throw fail(400, 'Request body must be valid JSON.');
    }
}

function getCookies(request) {
    return Object.fromEntries((request.headers.cookie || '')
        .split(';')
        .map(cookie => cookie.trim())
        .filter(Boolean)
        .map(cookie => {
            const separator = cookie.indexOf('=');
            return separator < 0
                ? [cookie, '']
                : [cookie.slice(0, separator), decodeURIComponent(cookie.slice(separator + 1))];
        }));
}

async function getUser(request) {
    const token = getCookies(request).safe_session;
    if (!token) return null;
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const [rows] = await pool.execute(
        `SELECT u.id, u.name, u.email, u.department, u.role
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?`,
        [tokenHash, Date.now()]
    );
    return rows[0] || null;
}

async function requireUser(request) {
    const user = await getUser(request);
    if (!user) throw fail(401, 'Please log in to continue.');
    return user;
}

async function requireStaff(request) {
    const user = await requireUser(request);
    if (!STAFF_ROLES.has(user.role)) throw fail(403, 'Staff access is required.');
    return user;
}

async function requireAdmin(request) {
    const user = await requireUser(request);
    if (user.role !== 'admin') throw fail(403, 'Administrator access is required.');
    return user;
}

async function requireGsuOrAdmin(request) {
    const user = await requireUser(request);
    if (user.role !== 'gsu' && user.role !== 'admin') {
        throw fail(403, 'GSU or Administrator access is required.');
    }
    return user;
}

async function requireStakeholder(request) {
    const user = await requireUser(request);
    if (!['faculty', 'mict', 'guidance'].includes(user.role)) {
        throw fail(403, 'Stakeholder access is required.');
    }
    return user;
}

function publicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        department: user.department || '',
        role: user.role || 'user',
        roleLabel: ROLE_LABELS[user.role || 'user'] || 'Student'
    };
}

function validateText(value, field, maxLength, minLength = 1) {
    if (typeof value !== 'string') throw fail(400, `${field} is required.`);
    const text = value.trim();
    if (text.length < minLength || text.length > maxLength) {
        throw fail(400, `${field} must be between ${minLength} and ${maxLength} characters.`);
    }
    return text;
}

function validateEmail(value) {
    if (typeof value !== 'string') throw fail(400, 'A valid email address is required.');
    const email = value.trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw fail(400, 'A valid email address is required.');
    }
    return email;
}

async function createSession(response, userId) {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const expiresAt = Date.now() + SESSION_MAX_AGE * 1000;
    await pool.execute('DELETE FROM sessions WHERE expires_at <= ?', [Date.now()]);
    await pool.execute(
        'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
        [tokenHash, userId, expiresAt]
    );
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader('Set-Cookie',
        `safe_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}${secure}`);
}

function clearSessionCookie(response) {
    response.setHeader('Set-Cookie', 'safe_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

async function serializeFeedback(item, user) {
    const [[voteResult], [commentResult], [userVote]] = await Promise.all([
        pool.execute('SELECT COUNT(*) AS count FROM votes WHERE feedback_id = ?', [item.id]),
        pool.execute('SELECT COUNT(*) AS count FROM comments WHERE feedback_id = ?', [item.id]),
        user
            ? pool.execute('SELECT 1 AS voted FROM votes WHERE feedback_id = ? AND user_id = ?', [item.id, user.id])
            : Promise.resolve([[]])
    ]);
    return {
        id: item.id,
        subject: item.subject,
        message: item.message,
        category: item.category,
        urgency: item.urgency || 'Normal',
        anonymous: Boolean(item.anonymous),
        confidential: Boolean(item.is_confidential),
        author: item.anonymous ? 'Anonymous Student' : item.author_name,
        status: item.status,
        createdAt: new Date(item.created_at).toISOString(),
        votes: Number(voteResult[0].count),
        voted: userVote.length > 0,
        commentCount: Number(commentResult[0].count)
    };
}

async function initializeDatabase() {
    const connection = await mysql.createConnection({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        ...DB_SSL_OPTION
    });
    try {
        await connection.query(
            `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`
             CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
    } finally {
        await connection.end();
    }

    pool = mysql.createPool({
        host: DB_HOST,
        port: DB_PORT,
        user: DB_USER,
        password: DB_PASSWORD,
        ...DB_SSL_OPTION,
        database: DB_NAME,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: 'utf8mb4'
    });

    const schema = [
        `CREATE TABLE IF NOT EXISTS users (
            id CHAR(36) NOT NULL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(254) NOT NULL UNIQUE,
            department VARCHAR(120) NOT NULL DEFAULT '',
            role VARCHAR(20) NOT NULL DEFAULT 'user',
            salt CHAR(32) NOT NULL,
            password_hash CHAR(128) NOT NULL,
            created_at DATETIME(3) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS sessions (
            token_hash CHAR(64) NOT NULL PRIMARY KEY,
            user_id CHAR(36) NOT NULL,
            expires_at BIGINT NOT NULL,
            INDEX idx_sessions_expiration (expires_at),
            CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS feedback (
            id CHAR(36) NOT NULL PRIMARY KEY,
            user_id CHAR(36) NOT NULL,
            author_name VARCHAR(100) NOT NULL,
            anonymous BOOLEAN NOT NULL DEFAULT FALSE,
            subject VARCHAR(100) NOT NULL,
            message VARCHAR(800) NOT NULL,
            category VARCHAR(40) NOT NULL,
            urgency VARCHAR(20) NOT NULL,
            status VARCHAR(40) NOT NULL,
            is_confidential BOOLEAN NOT NULL DEFAULT FALSE,
            created_at DATETIME(3) NOT NULL,
            INDEX idx_feedback_created (created_at),
            CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS votes (
            feedback_id CHAR(36) NOT NULL,
            user_id CHAR(36) NOT NULL,
            PRIMARY KEY (feedback_id, user_id),
            CONSTRAINT fk_votes_feedback FOREIGN KEY (feedback_id) REFERENCES feedback(id) ON DELETE CASCADE,
            CONSTRAINT fk_votes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS comments (
            id CHAR(36) NOT NULL PRIMARY KEY,
            feedback_id CHAR(36) NOT NULL,
            user_id CHAR(36) NOT NULL,
            author_name VARCHAR(100) NOT NULL,
            message VARCHAR(500) NOT NULL,
            is_admin BOOLEAN NOT NULL DEFAULT FALSE,
            created_at DATETIME(3) NOT NULL,
            INDEX idx_comments_feedback_created (feedback_id, created_at),
            CONSTRAINT fk_comments_feedback FOREIGN KEY (feedback_id) REFERENCES feedback(id) ON DELETE CASCADE,
            CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS notifications (
            id CHAR(36) NOT NULL PRIMARY KEY,
            user_id CHAR(36) NOT NULL,
            feedback_id CHAR(36) NOT NULL,
            type VARCHAR(20) NOT NULL,
            detail VARCHAR(500) NOT NULL,
            is_read BOOLEAN NOT NULL DEFAULT FALSE,
            created_at DATETIME(3) NOT NULL,
            INDEX idx_notifications_user_created (user_id, created_at),
            CONSTRAINT fk_notifications_feedback FOREIGN KEY (feedback_id) REFERENCES feedback(id) ON DELETE CASCADE,
            CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
        `CREATE TABLE IF NOT EXISTS technical_tickets (
            id CHAR(36) NOT NULL PRIMARY KEY,
            user_id CHAR(36) NOT NULL,
            author_name VARCHAR(100) NOT NULL,
            subject VARCHAR(100) NOT NULL,
            message VARCHAR(800) NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'Open',
            created_at DATETIME(3) NOT NULL,
            INDEX idx_technical_tickets_created (created_at),
            CONSTRAINT fk_technical_tickets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
    ];
    for (const statement of schema) await pool.query(statement);
    const [userColumns] = await pool.query("SHOW COLUMNS FROM users LIKE 'role'");
    if (!userColumns.length) {
        await pool.query("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'user'");
    }
    const [commentColumns] = await pool.query("SHOW COLUMNS FROM comments LIKE 'is_admin'");
    if (!commentColumns.length) {
        await pool.query('ALTER TABLE comments ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT FALSE');
    }
    const [confidentialColumn] = await pool.query("SHOW COLUMNS FROM feedback LIKE 'is_confidential'");
    if (!confidentialColumn.length) {
        await pool.query('ALTER TABLE feedback ADD COLUMN is_confidential BOOLEAN NOT NULL DEFAULT FALSE');
    }
    await initializeConfiguredAccount({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        name: 'S.A.F.E. Administrator',
        department: 'CSPC Administration',
        role: 'admin',
        label: 'ADMIN'
    });
    await initializeConfiguredAccount({
        email: GSU_EMAIL,
        password: GSU_PASSWORD,
        name: 'General Services Unit',
        department: 'General Services Unit',
        role: 'gsu',
        label: 'GSU'
    });
    await pool.query('SELECT 1');
}

async function initializeConfiguredAccount({ email, password, name, department, role, label }) {
    if (!email && !password) return;
    if (!email || !password) {
        throw new Error(`Set both ${label}_EMAIL and ${label}_PASSWORD to enable this account.`);
    }
    const accountEmail = validateEmail(email);
    if (password.length < 12 || password.length > 128) {
        throw new Error(`${label}_PASSWORD must be between 12 and 128 characters.`);
    }
    const salt = randomBytes(16);
    const passwordHash = Buffer.from(await scrypt(password, salt, 64));
    await pool.execute(
        `INSERT INTO users (id, name, email, department, role, salt, password_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            department = VALUES(department),
            role = VALUES(role),
            salt = VALUES(salt),
            password_hash = VALUES(password_hash)`,
        [randomUUID(), name, accountEmail, department, role, salt.toString('hex'), passwordHash.toString('hex'), new Date()]
    );
}

async function handleApi(request, response, url) {
    const { pathname } = url;
    if (request.method === 'GET' && pathname === '/api/health') {
        await pool.query('SELECT 1');
        return sendJson(response, 200, { status: 'ok', database: 'connected' });
    }
    if (request.method === 'GET' && pathname === '/api/gsu/feedback') {
        const user = await requireGsuOrAdmin(request);
    
        const [items] = await pool.execute(
            `SELECT * FROM feedback 
             WHERE is_confidential = FALSE
               AND LOWER(TRIM(category)) IN ('facilities', 'cafeteria & dining', 'cafeteria and dining', 'campus safety')
             ORDER BY created_at DESC`
        );
    
        const feedback = await Promise.all(items.map(item => serializeFeedback(item, user)));
        return sendJson(response, 200, { feedback });
    }
    if (request.method === 'GET' && pathname === '/api/stakeholder/feedback') {
        const user = await requireStakeholder(request);
        let query;
        if (user.role === 'faculty') {
            query = pool.execute(
                'SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at DESC',
                [user.id]
            );
        } else if (user.role === 'mict') {
            query = pool.execute(
                "SELECT * FROM feedback WHERE category = 'Technical Support' AND is_confidential = FALSE ORDER BY created_at DESC"
            );
        } else {
            query = pool.execute(
                "SELECT * FROM feedback WHERE category = 'Guidance & Personal' AND is_confidential = TRUE ORDER BY created_at DESC"
            );
        }
        const [items] = await query;
        const feedback = await Promise.all(items.map(item => serializeFeedback(item, user)));
        return sendJson(response, 200, { feedback });
    }

    if (request.method === 'POST' && pathname === '/api/auth/register') {
        const body = await readJson(request);
        const name = validateText(body.name, 'Name', 100, 2);
        const email = validateEmail(body.email);
        if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128) {
            throw fail(400, 'Password must be between 8 and 128 characters.');
        }
        const salt = randomBytes(16);
        const passwordHash = Buffer.from(await scrypt(body.password, salt, 64));
        const user = {
            id: randomUUID(),
            name,
            email,
            department: 'College of Computer Studies (CCS) - BSIT'
        };
        try {
            await pool.execute(
                `INSERT INTO users (id, name, email, department, role, salt, password_hash, created_at)
                 VALUES (?, ?, ?, ?, 'user', ?, ?, ?)`,
                [user.id, user.name, user.email, user.department, salt.toString('hex'),
                    passwordHash.toString('hex'), new Date()]
            );
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') throw fail(409, 'An account with this email already exists.');
            throw error;
        }
        await createSession(response, user.id);
        return sendJson(response, 201, { user: publicUser(user) });
    }

    if (request.method === 'POST' && pathname === '/api/auth/login') {
        const body = await readJson(request);
        const email = validateEmail(body.email);
        const [users] = await pool.execute(
            'SELECT id, name, email, department, role, salt, password_hash FROM users WHERE email = ?',
            [email]
        );
        const user = users[0];
        if (!user || typeof body.password !== 'string') throw fail(401, 'The email or password is incorrect.');
        const candidate = Buffer.from(await scrypt(body.password, Buffer.from(user.salt, 'hex'), 64));
        const expected = Buffer.from(user.password_hash, 'hex');
        if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
            throw fail(401, 'The email or password is incorrect.');
        }
        await createSession(response, user.id);
        return sendJson(response, 200, { user: publicUser(user) });
    }

    if (request.method === 'GET' && pathname === '/api/auth/me') {
        const user = await getUser(request);
        return sendJson(response, 200, { user: user ? publicUser(user) : null });
    }

    if (request.method === 'GET' && pathname === '/api/admin/stakeholders') {
        await requireAdmin(request);
        const [users] = await pool.query(
            `SELECT id, name, email, department, role, created_at AS createdAt
             FROM users
             WHERE role IN ('faculty', 'gsu', 'mict', 'guidance')
             ORDER BY role, name`
        );
        return sendJson(response, 200, { users });
    }

    if (request.method === 'POST' && pathname === '/api/admin/stakeholders') {
        await requireAdmin(request);
        const body = await readJson(request);
        const name = validateText(body.name, 'Name', 100, 2);
        const email = validateEmail(body.email);
        const roleDetails = {
            faculty: 'CSPC Faculty',
            gsu: 'General Services Unit',
            mict: 'MICT & ICTU',
            guidance: 'Guidance Office'
        };
        if (!Object.hasOwn(roleDetails, body.role)) {
            throw fail(400, 'Choose a valid stakeholder role.');
        }
        if (typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) {
            throw fail(400, 'Password must be between 12 and 128 characters.');
        }

        const salt = randomBytes(16);
        const passwordHash = Buffer.from(await scrypt(body.password, salt, 64));
        const role = body.role;
        const user = {
            id: randomUUID(),
            name,
            email,
            department: roleDetails[role],
            role
        };
        try {
            await pool.execute(
                `INSERT INTO users (id, name, email, department, role, salt, password_hash, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [user.id, name, email, user.department, role, salt.toString('hex'),
                    passwordHash.toString('hex'), new Date()]
            );
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') throw fail(409, 'An account with this email already exists.');
            throw error;
        }
        return sendJson(response, 201, { user: publicUser(user) });
    }

    if (request.method === 'POST' && pathname === '/api/auth/logout') {
        const token = getCookies(request).safe_session;
        if (token) {
            const tokenHash = createHash('sha256').update(token).digest('hex');
            await pool.execute('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
        }
        clearSessionCookie(response);
        return sendJson(response, 200, { success: true });
    }

    if (request.method === 'PATCH' && pathname === '/api/profile') {
        const user = await requireUser(request);
        const body = await readJson(request);
        const name = validateText(body.name, 'Name', 100, 2);
        const email = validateEmail(body.email);
        const department = validateText(body.department, 'Department', 120);
        try {
            await pool.execute(
                'UPDATE users SET name = ?, email = ?, department = ? WHERE id = ?',
                [name, email, department, user.id]
            );
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') throw fail(409, 'That email is already used by another account.');
            throw error;
        }
        await pool.execute(
            'UPDATE feedback SET author_name = ? WHERE user_id = ? AND anonymous = FALSE',
            [name, user.id]
        );
        return sendJson(response, 200, { user: publicUser({ ...user, name, email, department }) });
    }

    if (request.method === 'GET' && pathname === '/api/feedback') {
        const user = await getUser(request);
        const [items] = await pool.execute(
            'SELECT * FROM feedback WHERE is_confidential = FALSE OR user_id = ? ORDER BY created_at DESC',
            [user ? user.id : null]
        );
        const feedback = await Promise.all(items.map(item => serializeFeedback(item, user)));
        return sendJson(response, 200, { feedback });
    }
    if (request.method === 'POST' && pathname === '/api/feedback') {
        const user = await requireUser(request);
        const body = await readJson(request);

        const { errors, value } = validateFeedback(body);
        if (errors.length) throw fail(400, errors[0]);
        const { subject, message, category, urgency, anonymous } = value;

        if (user.role === 'faculty' && !['Academic', 'Administrative'].includes(category)) {
            throw fail(403, 'Faculty accounts can submit Academic or Administrative feedback only.');
        }
        const id = randomUUID();
        const createdAt = new Date();
        const confidential = category === 'Guidance & Personal';

        await pool.execute(
            `INSERT INTO feedback (id, user_id, author_name, anonymous, subject, message, category, urgency, status, is_confidential, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Just Submitted', ?, ?)`,
            [id, user.id, user.name, anonymous, subject, message, category, urgency, confidential, createdAt]
        );

        const [rows] = await pool.execute('SELECT * FROM feedback WHERE id = ?', [id]);
        const createdItem = await serializeFeedback(rows[0], user);

        return sendJson(response, 201, { feedback: createdItem, message: 'Report submitted successfully.' });
    }

    if (request.method === 'GET' && pathname === '/api/notifications') {
        const user = await requireUser(request);
        const [[countRows], [items]] = await Promise.all([
            pool.execute('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = FALSE', [user.id]),
            pool.execute(
                `SELECT id, feedback_id AS feedbackId, type, detail, is_read AS isRead, created_at AS createdAt
                 FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`,
                [user.id]
            )
        ]);
        return sendJson(response, 200, {
            notifications: items.map(item => ({
                ...item,
                isRead: Boolean(item.isRead),
                createdAt: new Date(item.createdAt).toISOString()
            })),
            unreadCount: Number(countRows[0].count)
        });
    }

    if (request.method === 'PATCH' && pathname === '/api/notifications/read') {
        const user = await requireUser(request);
        await pool.execute(
            'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
            [user.id]
        );
        return sendJson(response, 200, { success: true });
    }

    const notificationReadMatch = pathname.match(/^\/api\/notifications\/([0-9a-f-]+)\/read$/i);
    if (request.method === 'PATCH' && notificationReadMatch) {
        const user = await requireUser(request);
        const [items] = await pool.execute(
            'SELECT id FROM notifications WHERE id = ? AND user_id = ?',
            [notificationReadMatch[1], user.id]
        );
        if (!items.length) throw fail(404, 'Notification not found.');
        await pool.execute(
            'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
            [notificationReadMatch[1], user.id]
        );
        return sendJson(response, 200, { success: true });
    }

    if (request.method === 'GET' && pathname === '/api/admin/feedback') {
        const user = await requireAdmin(request);
        const [items] = await pool.execute(
            'SELECT * FROM feedback WHERE is_confidential = FALSE ORDER BY created_at DESC'
        );
        const feedback = await Promise.all(items.map(item => serializeFeedback(item, user)));
        return sendJson(response, 200, { feedback });
    }

    const statusMatch = pathname.match(/^\/api\/(?:admin|gsu|stakeholder)\/feedback\/([0-9a-f-]+)\/status$/i);
    if (request.method === 'PATCH' && statusMatch) {
        const user = await requireUser(request);
        if (!['admin', 'gsu', 'mict', 'guidance'].includes(user.role)) {
            throw fail(403, 'Stakeholder access is required to update report status.');
        }
        if (pathname.startsWith('/api/admin/') && user.role !== 'admin') {
            throw fail(403, 'Administrator access is required.');
        }
        if (pathname.startsWith('/api/gsu/') && !['gsu', 'admin'].includes(user.role)) {
            throw fail(403, 'GSU access is required.');
        }
        if (pathname.startsWith('/api/stakeholder/') && !['mict', 'guidance', 'admin'].includes(user.role)) {
            throw fail(403, 'Stakeholder access is required.');
        }
        const body = await readJson(request);
        const status = validateText(body.status, 'Status', 40);
        if (!['Just Submitted', 'Under Review', 'In Progress', 'Approved', 'Resolved', 'Rejected'].includes(status)) {
            throw fail(400, 'Choose a valid report status.');
        }

        const [items] = await pool.execute(
            'SELECT user_id, subject, category, status, is_confidential FROM feedback WHERE id = ?',
            [statusMatch[1]]
        );
        if (!items.length) throw fail(404, 'Feedback not found.');
        const item = items[0];
        const allowedCategories = {
            gsu: ['Facilities', 'Cafeteria & Dining', 'Campus Safety'],
            mict: ['Technical Support'],
            guidance: ['Guidance & Personal']
        };
        if (item.is_confidential && user.role !== 'guidance') {
            throw fail(403, 'Confidential Guidance reports can only be managed by the Guidance Office.');
        }
        if (user.role !== 'admin' &&
            (!allowedCategories[user.role] || !allowedCategories[user.role].includes(item.category) ||
                (user.role === 'guidance' && !item.is_confidential))) {
            throw fail(403, 'Your account cannot manage reports in this category.');
        }
        if (!canHandle(user, item.category) ||
            (user.role === 'guidance' && !SENSITIVE_CATEGORIES.has(item.category))) {
            throw fail(403, 'Your account cannot manage reports in this category.');
        }

        await pool.execute(
            'UPDATE feedback SET status = ? WHERE id = ?',
            [status, statusMatch[1]]
        );
        if (item.status !== status) {
            await pool.execute(
                `INSERT INTO notifications (id, user_id, feedback_id, type, detail, created_at)
                 VALUES (?, ?, ?, 'status', ?, ?)`,
                [randomUUID(), item.user_id, statusMatch[1],
                    `Status updated to ${status}: ${item.subject}`, new Date()]
            );
        }
        return sendJson(response, 200, { id: statusMatch[1], status });
    }

    const voteMatch = pathname.match(/^\/api\/feedback\/([0-9a-f-]+)\/vote$/i);
    if (request.method === 'POST' && voteMatch) {
        const user = await requireUser(request);
        const connection = await pool.getConnection();
        let voted;
        try {
            await connection.beginTransaction();
            const [items] = await connection.execute(
                'SELECT id, is_confidential FROM feedback WHERE id = ? FOR UPDATE',
                [voteMatch[1]]
            );
            if (!items.length) throw fail(404, 'Feedback not found.');
            if (items[0].is_confidential) throw fail(404, 'Feedback not found.');
            const [existing] = await connection.execute(
                'SELECT user_id FROM votes WHERE feedback_id = ? AND user_id = ?',
                [voteMatch[1], user.id]
            );
            voted = existing.length === 0;
            if (voted) {
                await connection.execute(
                    'INSERT INTO votes (feedback_id, user_id) VALUES (?, ?)',
                    [voteMatch[1], user.id]
                );
            } else {
                await connection.execute(
                    'DELETE FROM votes WHERE feedback_id = ? AND user_id = ?',
                    [voteMatch[1], user.id]
                );
            }
            await connection.commit();
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
        const [rows] = await pool.execute(
            'SELECT COUNT(*) AS count FROM votes WHERE feedback_id = ?',
            [voteMatch[1]]
        );
        const count = rows[0] ? rows[0].count : 0;
        return sendJson(response, 200, { votes: Number(count), voted });
        return sendJson(response, 200, { votes: Number(result.count), voted });
    }

    const commentsMatch = pathname.match(/^\/api\/feedback\/([0-9a-f-]+)\/comments$/i);
    if (commentsMatch && request.method === 'GET') {
        const [items] = await pool.execute(
            'SELECT id, user_id, anonymous, is_confidential FROM feedback WHERE id = ?',
            [commentsMatch[1]]
        );
        if (!items.length) throw fail(404, 'Feedback not found.');
        if (items[0].is_confidential) {
            const user = await requireUser(request);
            if (user.role !== 'guidance' && user.id !== items[0].user_id) {
                throw fail(404, 'Feedback not found.');
            }
        }
        const [comments] = await pool.execute(
            `SELECT id, user_id AS userId, author_name AS authorName, message, is_admin AS isAdmin, created_at AS createdAt
             FROM comments WHERE feedback_id = ? ORDER BY created_at ASC`,
            [commentsMatch[1]]
        );
        return sendJson(response, 200, {
            comments: comments.map(({ userId, ...comment }) => ({
                ...comment,
                authorName: items[0].anonymous && userId === items[0].user_id
                    ? 'Anonymous Student' : comment.authorName,
                isAdmin: Boolean(comment.isAdmin),
                createdAt: new Date(comment.createdAt).toISOString()
            }))
        });
    }

    if (commentsMatch && request.method === 'POST') {
        const user = await requireUser(request);
        const [items] = await pool.execute(
            'SELECT id, user_id, anonymous, subject, is_confidential FROM feedback WHERE id = ?',
            [commentsMatch[1]]
        );
        if (!items.length) throw fail(404, 'Feedback not found.');
        if (items[0].is_confidential &&
            user.role !== 'guidance' && user.id !== items[0].user_id) {
            throw fail(404, 'Feedback not found.');
        }
        const body = await readJson(request);
        const message = validateText(body.message, 'Comment', 500);
        const comment = {
            id: randomUUID(),
            authorName: items[0].anonymous && user.id === items[0].user_id
                ? 'Anonymous Student' : user.name,
            message,
            createdAt: new Date()
        };
        await pool.execute(
            `INSERT INTO comments (id, feedback_id, user_id, author_name, message, is_admin, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [comment.id, commentsMatch[1], user.id, comment.authorName, comment.message,
                ['admin', 'gsu', 'mict', 'guidance'].includes(user.role), comment.createdAt]
        );
        if (items[0].user_id !== user.id) {
            await pool.execute(
                `INSERT INTO notifications (id, user_id, feedback_id, type, detail, created_at)
                 VALUES (?, ?, ?, 'comment', ?, ?)`,
                [randomUUID(), items[0].user_id, commentsMatch[1],
                    `New comment on your feedback: ${items[0].subject}`, comment.createdAt]
            );
        }
        return sendJson(response, 201, {
            comment: {
                ...comment,
                isAdmin: ['admin', 'gsu', 'mict', 'guidance'].includes(user.role),
                createdAt: comment.createdAt.toISOString()
            }
        });
    }

    return sendJson(response, 404, { error: 'API route not found.' });
}

const app = express();
app.disable('x-powered-by');
app.engine('html', ejs.renderFile);
app.set('view engine', 'html');
app.set('views', ROOT);

app.use(csrfProtection);

app.get('/api/csrf-token', (request, response) => {
    response.set('Cache-Control', 'no-store').json({ csrfToken: request.csrfToken });
});

app.use('/api', async (request, response) => {
    const url = new URL(request.originalUrl, `http://${request.headers.host || 'localhost'}`);
    try {
        await handleApi(request, response, url);
    } catch (error) {
        if (error.status) {
            return sendJson(response, error.status, { 
                error: error.message, 
                message: error.message 
            });
        }
        console.error('Request failed:', error);
        return sendJson(response, 500, { 
            error: 'An unexpected server error occurred.', 
            message: 'An unexpected server error occurred.' 
        });
    }
});

app.get('/health', (request, response) => response.json({ status: 'ok' }));

const pageRoutes = {
    '/': { template: 'onboarding.html' },
    '/index.html': { template: 'index.html', roles: ['user', 'gsu'] },
    '/admin.html': { template: 'admin.html', roles: ['admin'] },
    '/gsu.html': { template: 'gsu.html', roles: ['gsu', 'admin'] },
    '/stakeholder.html': { template: 'stakeholder.html', roles: ['mict', 'guidance'] },
    '/faculty.html': { template: 'faculty.html', roles: ['faculty'] },
    '/guidance.html': { template: 'guidance.html', roles: ['guidance'] },
    '/onboarding.html': { template: 'onboarding.html' }
};

const rolePages = {
    admin: '/admin.html',
    gsu: '/gsu.html',
    faculty: '/faculty.html',
    mict: '/stakeholder.html',
    guidance: '/guidance.html',
    user: '/index.html'
};

app.get(Object.keys(pageRoutes), async (request, response, next) => {
    response.set({
        'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        Pragma: 'no-cache',
        Expires: '0',
        'X-Content-Type-Options': 'nosniff'
    });
    const page = pageRoutes[request.path];
    if (page.roles) {
        const user = await getUser(request);
        if (!user) return response.redirect(303, '/onboarding.html');
        if (!page.roles.includes(user.role)) {
            return response.redirect(303, rolePages[user.role] || '/onboarding.html');
        }
    }
    response.render(page.template, {}, (error, html) => {
        if (error) return next(error);
        response.send(html);
    });
});

const staticFiles = [
    '/style.css',
    '/theme.css',
    '/ui.js',
    '/onboarding.css',
    '/stakeholder.css',
    '/faculty.css',
    '/guidance.css',
    '/guidance.js',
    '/csrf.js',
    '/script.js',
    '/admin.js',
    '/gsu.js',
    '/stakeholders.js',
    '/faculty.js',
    '/onboarding.js',
    '/images/safe-logo.png',
    '/images/campus.jpg'
];

app.get(staticFiles, (request, response, next) => {
    const filePath = path.join(ROOT, request.path.slice(1));
    response.set('X-Content-Type-Options', 'nosniff');
    response.sendFile(filePath, error => {
        if (error) next(error);
    });
});

app.use((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
        return sendJson(response, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
    }
    return sendJson(response, 404, { error: 'File not found.' });
});

app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);
    if (error.status === 404) return sendJson(response, 404, { error: 'File not found.' });
    console.error('Request failed:', error);
    return sendJson(response, 500, { error: 'An unexpected server error occurred.' });
});

async function closeDatabase() {
    if (pool) await pool.end();
}

module.exports = { app, initializeDatabase, closeDatabase, PORT, DB_NAME, DB_HOST, DB_PORT };
