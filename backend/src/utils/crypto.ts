import crypto from 'crypto';

/**
 * Generates a cryptographically secure 6-digit numeric OTP using Node's crypto module.
 */
export function generateSecureOTP(length: number = 6): string {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length);
  const otpNumber = crypto.randomInt(min, max);
  return otpNumber.toString();
}

/**
 * Hashes an OTP string using SHA-256 for secure database storage.
 */
export function hashOTP(otp: string): string {
  return crypto.createHash('sha256').update(otp.trim()).digest('hex');
}

/**
 * Verifies a plain OTP against a stored SHA-256 hash in constant time.
 */
export function verifyOTPHash(plainOTP: string, storedHash: string): boolean {
  const computedHash = hashOTP(plainOTP);
  const bufferA = Buffer.from(computedHash, 'hex');
  const bufferB = Buffer.from(storedHash, 'hex');

  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}
