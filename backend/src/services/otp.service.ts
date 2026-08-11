import { OTPModel, IOTPRecord } from '../models/otp.model';
import { generateSecureOTP, hashOTP, verifyOTPHash } from '../utils/crypto';
import { EmailProviderFactory } from './email/email.factory';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface ISendOTPResponse {
  success: boolean;
  message: string;
  previewUrl?: string | null;
  cooldownSeconds: number;
}

export interface IVerifyOTPResponse {
  success: boolean;
  message: string;
}

export class OTPService {
  /**
   * Generates a 6-digit OTP, hashes it, stores it with 5-min expiration, and dispatches email via Ethereal SMTP.
   */
  public static async sendOTP(email: string, purpose: string = 'Verification'): Promise<ISendOTPResponse> {
    const cleanEmail = email.toLowerCase().trim();
    const now = new Date();

    // 1. Check rate-limit cooldown (e.g. 60 seconds)
    const existing = await OTPModel.findByEmail(cleanEmail);
    if (existing && existing.lastSentAt) {
      const elapsedSeconds = (now.getTime() - new Date(existing.lastSentAt).getTime()) / 1000;
      if (elapsedSeconds < env.OTP_COOLDOWN_SECONDS) {
        const remaining = Math.ceil(env.OTP_COOLDOWN_SECONDS - elapsedSeconds);
        logger.warn(`[OTP Service] Rate limit cooldown active for ${cleanEmail}. ${remaining}s remaining.`);
        return {
          success: false,
          message: `Please wait ${remaining} second(s) before requesting a new OTP.`,
          cooldownSeconds: remaining
        };
      }
    }

    // 2. Generate secure 6-digit OTP & Hash
    const plainOTP = generateSecureOTP(env.OTP_LENGTH);
    const otpHash = hashOTP(plainOTP);
    const expiresAt = new Date(now.getTime() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

    // 3. Store in Database
    await OTPModel.createOrUpdate({
      email: cleanEmail,
      otpHash,
      expiresAt,
      lastSentAt: now,
      attempts: 0,
      isUsed: false
    });

    logger.info(`[OTP Service] Secure OTP generated for ${cleanEmail} (Expires in ${env.OTP_EXPIRY_MINUTES}m)`);

    // 4. Send Email via Ethereal SMTP
    const emailProvider = EmailProviderFactory.getProvider();
    const mailResult = await emailProvider.sendEmail({
      to: cleanEmail,
      subject: `Your ${purpose} One-Time Password (OTP) - Smart Health Predictor`,
      text: `Your One-Time Password (OTP) for ${purpose} is: ${plainOTP}. It expires in ${env.OTP_EXPIRY_MINUTES} minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px; color: #1e293b; max-width: 500px; border: 1px solid #e2e8f0; border-radius: 16px; margin: 0 auto; bg-color: #ffffff;">
          <h2 style="color: #0284c7; text-align: center; margin-bottom: 16px; font-weight: 800;">Smart Health Predictor</h2>
          <p style="font-size: 14px;">Hello,</p>
          <p style="font-size: 14px;">Use the following One-Time Password (OTP) to complete your ${purpose.toLowerCase()}:</p>
          <div style="background-color: #edf4ff; border: 1px solid #bae6fd; padding: 18px; font-size: 28px; font-weight: 900; letter-spacing: 6px; text-align: center; border-radius: 12px; margin: 20px 0; color: #0f172a; font-family: monospace;">
            ${plainOTP}
          </div>
          <div style="text-align: center; margin: 20px 0;">
            <a href="http://localhost:5173/login?email=${encodeURIComponent(cleanEmail)}&otp=${plainOTP}" style="background-color: #0284c7; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 13px; display: inline-block;">
              ⚡ Click Here to Auto-Verify OTP & Reset Password
            </a>
          </div>
          <p style="font-size: 12px; color: #64748b; line-height: 1.5;">This code is single-use and valid for exactly <strong>${env.OTP_EXPIRY_MINUTES} minutes</strong>. Do not share this code with anyone.</p>
        </div>
      `
    });

    return {
      success: true,
      message: `OTP dispatched to ${cleanEmail} via ${emailProvider.name}.`,
      previewUrl: mailResult.previewUrl,
      cooldownSeconds: env.OTP_COOLDOWN_SECONDS
    };
  }

  /**
   * Verifies plain OTP against stored hash, enforces expiration & single-use, and deletes OTP on success.
   */
  public static async verifyOTP(email: string, plainOTP: string): Promise<IVerifyOTPResponse> {
    const cleanEmail = email.toLowerCase().trim();
    const cleanOTP = (plainOTP || '').trim();

    if (!cleanOTP || cleanOTP.length !== env.OTP_LENGTH) {
      return { success: false, message: `OTP must be exactly ${env.OTP_LENGTH} digits.` };
    }

    const record = await OTPModel.findByEmail(cleanEmail);
    if (!record) {
      return { success: false, message: 'No active OTP found for this email. Please request a new code.' };
    }

    // Check expiration
    if (new Date() > new Date(record.expiresAt)) {
      await OTPModel.deleteByEmail(cleanEmail);
      logger.warn(`[OTP Service] Expired OTP attempt for ${cleanEmail}`);
      return { success: false, message: 'OTP has expired. Please request a new code.' };
    }

    // Check single-use flag
    if (record.isUsed) {
      await OTPModel.deleteByEmail(cleanEmail);
      return { success: false, message: 'This OTP has already been used.' };
    }

    // Hash & Constant-time verification check
    const isValid = verifyOTPHash(cleanOTP, record.otpHash);
    if (!isValid) {
      record.attempts += 1;
      await OTPModel.createOrUpdate(record);
      logger.warn(`[OTP Service] Failed OTP verification attempt for ${cleanEmail} (Attempt ${record.attempts})`);

      if (record.attempts >= 5) {
        await OTPModel.deleteByEmail(cleanEmail);
        return { success: false, message: 'Too many invalid attempts. OTP invalidated.' };
      }

      return { success: false, message: 'Invalid OTP code. Please double-check and try again.' };
    }

    // Mark as used & DELETE AFTER SUCCESSFUL VERIFICATION
    await OTPModel.deleteByEmail(cleanEmail);
    logger.info(`[OTP Service] OTP verified successfully for ${cleanEmail}. Record deleted.`);

    return {
      success: true,
      message: 'OTP verified successfully.'
    };
  }

  /**
   * Resends OTP respecting rate-limit cooldown.
   */
  public static async resendOTP(email: string, purpose: string = 'Verification'): Promise<ISendOTPResponse> {
    return this.sendOTP(email, purpose);
  }

  /**
   * Invalidates / deletes expired OTPs from database.
   */
  public static async invalidateExpiredOTPs(): Promise<number> {
    const count = await OTPModel.deleteExpired();
    if (count > 0) {
      logger.info(`[OTP Service] Cleaned up ${count} expired/used OTP records.`);
    }
    return count;
  }
}
