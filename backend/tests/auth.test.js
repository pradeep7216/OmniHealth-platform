const request = require('supertest');
const express = require('express');
const { router: authRouter } = require('../routes/auth');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);

describe('Authentication API Endpoints', () => {
  const uniqueEmail = `test_candidate_${Date.now()}@health.com`;
  const testPassword = 'TestPassword123!';

  it('should register a new user successfully', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test Candidate User',
        email: uniqueEmail,
        password: testPassword,
        mobileNumber: '+91 98765 00000'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('email', uniqueEmail.toLowerCase());
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should reject registration with duplicate email', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Duplicate User',
        email: uniqueEmail,
        password: testPassword
      });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('message');
    expect(res.body.message).toContain('User already exists');
  });

  it('should authenticate existing user with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: uniqueEmail,
        password: testPassword
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe(uniqueEmail.toLowerCase());
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: uniqueEmail,
        password: 'WrongPassword999!'
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain('Invalid credentials');
  });

  it('should generate Ethereal OTP preview link when user requests forgot password', async () => {
    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({
        email: uniqueEmail,
        channel: 'email'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body).toHaveProperty('previewUrl');
  }, 10000);
});
