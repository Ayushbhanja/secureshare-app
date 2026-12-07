import rateLimit from 'express-rate-limit';

const safeKeyGenerator = (req) => req.ip || req.socket?.remoteAddress || 'unknown';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: safeKeyGenerator,
  message: {
    success: false,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many requests. Please try again later.',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: safeKeyGenerator,
  message: {
    success: false,
    code: 'AUTH_RATE_LIMIT',
    message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
  },
});

export const scanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: safeKeyGenerator,
  message: {
    success: false,
    code: 'SCAN_RATE_LIMIT',
    message: 'Scan rate limit exceeded. Please wait before submitting more scans.',
  },
});
