// Smart Health Predictor Backend Server
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { router: authRouter } = require('./routes/auth');
const predictRouter = require('./routes/predict');
const advancePredictRouter = require('./routes/advancePredict');
const doctorsRouter = require('./routes/doctors');
const adminRouter = require('./routes/admin');
const { router: paymentRouter } = require('./routes/payment');
const wearableRouter = require('./routes/wearable');
const bloodRouter = require('./routes/blood');
const mcpService = require('./services/mcpService');

const setupSwagger = require('./swagger');

const app = express();
const PORT = process.env.PORT || 5000;

// Setup Swagger API Documentation
setupSwagger(app);

// Enable CORS
app.use(cors({
  origin: '*', // For local development simplicity; can restrict to frontend dev URL in prod
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());

let otpRouter;
try {
  otpRouter = require('./dist/routes/otp.routes').default;
} catch (e) {
  otpRouter = require('./src/routes/otp.routes').default;
}

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/otp', otpRouter);
app.use('/api/predict', predictRouter);
app.use('/api/advance-predict', advancePredictRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payment', paymentRouter);
app.use('/api/wearable', wearableRouter);
app.use('/api/blood', bloodRouter);
app.use('/api/mcp', mcpService);

// Basic Health Check Route
app.get('/api/health', (req, res) => {
  res.json({ status: "OK", service: "Smart Health Predictor API", time: new Date() });
});

// Serve frontend in production (optional helper)
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  });
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong inside the server!' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Smart Health Predictor API server running on port ${PORT}`);
});
