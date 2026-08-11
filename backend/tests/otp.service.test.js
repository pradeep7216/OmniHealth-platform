const request = require('supertest');
const express = require('express');
const cors = require('cors');

// Import compiled TypeScript output from dist
const { OTPService } = require('../dist/services/otp.service');
const otpRoutes = require('../dist/routes/otp.routes').default;

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/otp', otpRoutes);

describe('TypeScript Email OTP Authentication System', () => {
  const testEmail = `test_otp_${Date.now()}@health.com`;
  let generatedPreviewUrl = null;

  it('should generate secure 6-digit OTP and send via Ethereal SMTP', async () => {
    const res = await request(app)
      .post('/api/otp/send')
      .send({ email: testEmail, purpose: 'Login' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('OTP dispatched');
    expect(res.body).toHaveProperty('previewUrl');
    generatedPreviewUrl = res.body.previewUrl;
  }, 20000);

  it('should enforce rate limit cooldown on rapid resend request', async () => {
    const res = await request(app)
      .post('/api/otp/resend')
      .send({ email: testEmail });

    expect(res.statusCode).toBe(429);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Please wait');
  });

  it('should reject invalid 6-digit OTP verification attempt', async () => {
    const res = await request(app)
      .post('/api/otp/verify')
      .send({ email: testEmail, otp: '000000' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid OTP code');
  });

  it('should invalidate expired / used OTP records cleanly', async () => {
    const res = await request(app)
      .post('/api/otp/invalidate')
      .send();

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('invalidatedCount');
  });
});
