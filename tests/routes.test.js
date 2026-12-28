const request = require('supertest');
const { app, closeDatabase, initializeDatabase } = require('../app');
const { csrfFrom, loginAs } = require('./helpers/session');

const PRIVATE = '/api/feedback/00000000-0000-0000-0000-000000000007/comments';

beforeAll(async () => { await initializeDatabase(); });
afterAll(async () => { await closeDatabase(); });

describe('public and anonymous access', () => {
    it('GET /health reports ok', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });

    it('redirects an anonymous user away from the dashboard', async () => {
        const res = await request(app).get('/index.html');
        expect(res.status).toBe(303);
        expect(res.headers.location).toBe('/onboarding.html');
    });
});

describe('submitting feedback as student 1', () => {
    let s1;
    beforeAll(async () => { s1 = await loginAs('s1@example.com'); });

    it('creates a report from a valid POST', async () => {
        const res = await s1.post('/api/feedback')
            .send({ subject: 'Broken fan', message: 'Not working', category: 'Facilities' });
        expect(res.status).toBe(201);
        expect(res.body.feedback.status).toBe('Just Submitted');
        expect(res.body.feedback.id).toMatch(/^[0-9a-f-]{36}$/i);
    });

    it('refuses a POST without a CSRF token', async () => {
        const res = await s1.post('/api/feedback')
            .set('X-CSRF-Token', '')
            .send({ subject: 'Broken fan', message: 'Not working', category: 'Facilities' });
        expect(res.status).toBe(403);
        expect(res.body.error).toBe('Invalid or missing CSRF token.');
    });

    it('rejects an empty subject with 400', async () => {
        const res = await s1.post('/api/feedback')
            .send({ subject: '', message: 'Not working', category: 'Facilities' });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Subject must be between 1 and 100 characters.');
    });
});

describe('student notifications', () => {
    it('notifies the feedback owner about comments and persists read state', async () => {
        const student1 = await loginAs('s1@example.com');
        const student2 = await loginAs('s2@example.com');
        const submitted = await student1.post('/api/feedback')
            .send({ subject: 'Library hours', message: 'Please extend the hours.', category: 'Academic' });
        expect(submitted.status).toBe(201);

        const comment = await student2.post(`/api/feedback/${submitted.body.feedback.id}/comments`)
            .send({ message: 'I agree with this suggestion.' });
        expect(comment.status).toBe(201);

        const admin = await loginAs('admin@example.com');
        const statusUpdate = await admin.patch(`/api/admin/feedback/${submitted.body.feedback.id}/status`)
            .send({ status: 'In Progress' });
        expect(statusUpdate.status).toBe(200);
        await admin.patch(`/api/admin/feedback/${submitted.body.feedback.id}/status`)
            .send({ status: 'In Progress' });

        const notifications = await student1.get('/api/notifications');
        expect(notifications.status).toBe(200);
        expect(notifications.body.unreadCount).toBe(2);
        const commentNotification = notifications.body.notifications.find(item => item.type === 'comment');
        const statusNotification = notifications.body.notifications.find(item => item.type === 'status');
        expect(commentNotification).toMatchObject({
            feedbackId: submitted.body.feedback.id,
            isRead: false
        });
        expect(commentNotification.detail).toContain('Library hours');
        expect(statusNotification.detail).toContain('In Progress');

        const notificationId = commentNotification.id;
        const markedRead = await student1.patch(`/api/notifications/${notificationId}/read`);
        expect(markedRead.status).toBe(200);
        const partiallyRead = await student1.get('/api/notifications');
        expect(partiallyRead.body.unreadCount).toBe(1);

        const markedAllRead = await student1.patch('/api/notifications/read');
        expect(markedAllRead.status).toBe(200);
        const reloaded = await student1.get('/api/notifications');
        expect(reloaded.body.unreadCount).toBe(0);
        expect(reloaded.body.notifications.every(item => item.isRead)).toBe(true);
    });
});

describe('ownership and roles', () => {
    it('student 2 cannot read the private report of student 1', async () => {
        const s2 = await loginAs('s2@example.com');
        const res = await s2.get(PRIVATE);
        expect(res.status).toBe(404);
    });

    it('student 1 can read their own private report', async () => {
        const s1 = await loginAs('s1@example.com');
        const res = await s1.get(PRIVATE);
        expect(res.status).toBe(200);
    });

    it('refuses a student the admin reports with 403', async () => {
        const s1 = await loginAs('s1@example.com');
        const res = await s1.get('/api/admin/feedback');
        expect(res.status).toBe(403);
    });

    it('lets an admin open the admin reports', async () => {
        const admin = await loginAs('admin@example.com');
        const res = await admin.get('/api/admin/feedback');
        expect(res.status).toBe(200);
    });
});

describe('session persistence', () => {
    it('keeps a signed-in session through a database reconnect and page reload', async () => {
        const student = await loginAs('s1@example.com');
        const dashboard = await student.get('/index.html');
        expect(dashboard.status).toBe(200);
        expect(dashboard.text).not.toContain('navigator.sendBeacon');

        const onboarding = await student.get('/onboarding.html');
        expect(onboarding.status).toBe(200);
        expect(onboarding.text).not.toContain('revokeSessionOnLanding');

        await closeDatabase();
        await initializeDatabase();

        const reloadedDashboard = await student.get('/index.html');
        expect(reloadedDashboard.status).toBe(200);

        const logout = await student.post('/api/auth/logout')
            .set('X-CSRF-Token', await csrfFrom(student));
        expect(logout.status).toBe(200);
        expect((await student.get('/index.html')).status).toBe(303);
    });
});
