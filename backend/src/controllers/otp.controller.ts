import { Request, Response } from 'express';
import { OTPService } from '../services/otp.service';
import { logger } from '../utils/logger';

export class OTPController {
  /**
   * POST /api/otp/send
   * Generate and send 6-digit OTP to user email.
   */
  public static async sendOTP(req: Request, res: Response) {
    try {
      const { email, purpose } = req.body;
      const result = await OTPService.sendOTP(email, purpose || 'Verification');

      if (!result.success) {
        return res.status(429).json(result);
      }

      return res.status(200).json(result);
    } catch (error: any) {
      logger.error('Error in sendOTP controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while sending OTP.'
      });
    }
  }

  /**
   * POST /api/otp/verify
   * Verify plain OTP against hashed record, enforce expiration & delete on success.
   */
  public static async verifyOTP(req: Request, res: Response) {
    try {
      const { email, otp } = req.body;
      const result = await OTPService.verifyOTP(email, otp);

      if (!result.success) {
        return res.status(400).json(result);
      }

      return res.status(200).json(result);
    } catch (error: any) {
      logger.error('Error in verifyOTP controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while verifying OTP.'
      });
    }
  }

  /**
   * POST /api/otp/resend
   * Resend OTP with cooldown rate-limit check.
   */
  public static async resendOTP(req: Request, res: Response) {
    try {
      const { email, purpose } = req.body;
      const result = await OTPService.resendOTP(email, purpose || 'Verification');

      if (!result.success) {
        return res.status(429).json(result);
      }

      return res.status(200).json(result);
    } catch (error: any) {
      logger.error('Error in resendOTP controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while resending OTP.'
      });
    }
  }

  /**
   * POST /api/otp/invalidate
   * Invalidate / cleanup expired OTP records.
   */
  public static async invalidateExpired(req: Request, res: Response) {
    try {
      const cleanedCount = await OTPService.invalidateExpiredOTPs();
      return res.status(200).json({
        success: true,
        message: `Successfully invalidated ${cleanedCount} expired OTP record(s).`,
        invalidatedCount: cleanedCount
      });
    } catch (error: any) {
      logger.error('Error in invalidateExpired controller:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while invalidating expired OTPs.'
      });
    }
  }
}
