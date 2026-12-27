const { createHmac, randomBytes, timingSafeEqual } = require('node:crypto');

const SECRET = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function readCookie(request, name) {
    const match = (request.headers.cookie || '').split(';')
        .map(part => part.trim())
        .find(part => part.startsWith(`${name}=`));
    return match ? match.slice(name.length + 1) : '';
}

// The token is tied to the login session, or to a visitor id before login.
function tokenFor(binding) {
    return createHmac('sha256', SECRET).update(binding).digest('hex');
}

function matches(given, expected) {
    const a = Buffer.from(String(given));
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}

function csrfProtection(request, response, next) {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    const session = readCookie(request, 'safe_session');
    let visitor = readCookie(request, 'safe_visitor');

    if (SAFE_METHODS.has(request.method)) {
        if (!session && !visitor) {
            visitor = randomBytes(16).toString('hex');
            response.append('Set-Cookie', `safe_visitor=${visitor}; HttpOnly; SameSite=Lax; Path=/${secure}`);
        }
        const token = tokenFor(session || visitor);
        if (readCookie(request, 'safe_csrf') !== token) {
            response.append('Set-Cookie', `safe_csrf=${token}; SameSite=Lax; Path=/${secure}`);
        }
        request.csrfToken = token;
        return next();
    }

    const binding = session || visitor;
    if (!binding || !matches(request.headers['x-csrf-token'] || '', tokenFor(binding))) {
        return response.status(403).json({
            error: 'Invalid or missing CSRF token.',
            message: 'Invalid or missing CSRF token.'
        });
    }
    return next();
}

module.exports = { csrfProtection };
