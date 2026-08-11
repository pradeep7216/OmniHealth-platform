const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');
const predictRouter = require('../routes/predict');

const JWT_SECRET = process.env.JWT_SECRET || 'smart-health-secret-key-12345';

const app = express();
app.use(express.json());
app.use('/api/predict', predictRouter);

describe('Health Risk Prediction API Endpoints', () => {
  const mockUser = { id: 'usr-patient-1', name: 'John Patient', email: 'patient@health.com', role: 'user' };
  const mockToken = jwt.sign(mockUser, JWT_SECRET, { expiresIn: '1h' });

  it('should assess and save a new health prediction report successfully', async () => {
    const reportData = {
      patientDetails: { name: 'John Patient', age: 35, gender: 'Male', bmi: 24.5 },
      selectedSymptoms: ['Chest Pain / Discomfort'],
      vitals: { systolic: 120, diastolic: 80, sugar: 95 }
    };

    const res = await request(app)
      .post('/api/predict/assess')
      .set('Authorization', `Bearer ${mockToken}`)
      .send(reportData);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.organScores).toBeDefined();
  }, 20000);

  it('should fetch user report history', async () => {
    const res = await request(app)
      .get('/api/predict/history')
      .set('Authorization', `Bearer ${mockToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  }, 20000);
});
