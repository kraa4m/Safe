const request = require('supertest');
const { app } = require('../../app');

// Returns an agent that keeps the session cookie after logging in.
async function loginAs(email, password = 'test-password') {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/login').send({ email, password });
    if (res.status !== 200) throw new Error(`Login failed for ${email} (status ${res.status})`);
    return agent;
}

module.exports = { loginAs };
