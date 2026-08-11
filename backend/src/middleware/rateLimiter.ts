import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

const requestCounts = new Map<string, { count: number; resetTime: number }>();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 10; // max 10 requests per 15 mins per IP

export function otpRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();

  const record = requestCounts.get(ip);
  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return next();
  }

  if (record.count >= MAX_REQUESTS) {
    logger.warn(`[RateLimiter] Rate limit exceeded for IP ${ip}`);
    return res.status(429).json({
      success: false,
      message: 'Too many OTP requests from this IP. Please try again after 15 minutes.'
    });
  }

  record.count += 1;
  next();
}
