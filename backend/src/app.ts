import express from 'express';
import cors from 'cors';
import otpRoutes from './routes/otp.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Mount production-ready TypeScript Email OTP routes
app.use('/api/otp', otpRoutes);

export default app;
