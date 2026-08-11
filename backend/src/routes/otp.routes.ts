import { Router } from 'express';
import { OTPController } from '../controllers/otp.controller';
import { validateSendOTP, validateVerifyOTP } from '../middleware/validate';
import { otpRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Send 6-digit OTP via Ethereal Mail
router.post('/send', otpRateLimiter, validateSendOTP, OTPController.sendOTP);

// Verify OTP (Single-use, timing-safe, deleted on success)
router.post('/verify', validateVerifyOTP, OTPController.verifyOTP);

// Resend OTP with cooldown rate-limit
router.post('/resend', otpRateLimiter, validateSendOTP, OTPController.resendOTP);

// Invalidate & cleanup expired OTPs
router.post('/invalidate', OTPController.invalidateExpired);

export default router;
