const request = require('supertest');
const { app } = require('../../app');

async function csrfFrom(agent) {
    const res = await agent.get('/api/csrf-token');
    return res.body.csrfToken;
}

// Returns a logged-in agent that sends a real CSRF token with every request.
async function loginAs(email, password = 'test-password') {
    const agent = request.agent(app);
    const token = await csrfFrom(agent); // must run before the POST is built
    const res = await agent.post('/api/auth/login')
        .set('X-CSRF-Token', token)
        .send({ email, password });
    if (res.status !== 200) throw new Error(`Login failed for ${email} (status ${res.status})`);
    agent.set('X-CSRF-Token', await csrfFrom(agent)); // new token for the session
    return agent;
}

module.exports = { csrfFrom, loginAs };
