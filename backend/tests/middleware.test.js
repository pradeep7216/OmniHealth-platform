const request = require('supertest');
const express = require('express');
const { authenticateToken } = require('../routes/auth');

const app = express();
app.use(express.json());

app.get('/api/protected-route', authenticateToken, (req, res) => {
  res.json({ message: 'Access granted', user: req.user });
});

describe('Authentication Middleware Protection', () => {
  it('should reject request without Authorization header', async () => {
    const res = await request(app).get('/api/protected-route');
    expect(res.statusCode).toBe(401);
    expect(res.body.message).toContain('No authorization token provided');
  });

  it('should reject request with malformed / invalid JWT token', async () => {
    const res = await request(app)
      .get('/api/protected-route')
      .set('Authorization', 'Bearer invalid.token.payload');

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain('Session expired or invalid token');
  });
});
