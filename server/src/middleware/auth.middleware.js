import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/crypto.js';

/**
 * Verifies the Bearer access token, checks active user status and tokenVersion,
 * and attaches the sanitized user document to req.user.
 */
export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication token is missing', 401, 'AUTH_TOKEN_MISSING');
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is missing', 401, 'AUTH_TOKEN_MISSING');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    const code = err.name === 'TokenExpiredError' ? 'AUTH_TOKEN_EXPIRED' : 'AUTH_TOKEN_INVALID';
    throw new AppError('Invalid or expired authentication token', 401, code);
  }

  if (decoded.type !== 'access' || !decoded.sub) {
    throw new AppError('Invalid token payload', 401, 'AUTH_TOKEN_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User account no longer exists', 401, 'AUTH_USER_NOT_FOUND');
  }

  if (user.status !== 'active') {
    throw new AppError('Account is suspended. Contact your administrator.', 403, 'AUTH_SUSPENDED');
  }

  if (decoded.tokenVersion !== user.tokenVersion) {
    throw new AppError('Session has been revoked. Please sign in again.', 401, 'AUTH_SESSION_REVOKED');
  }

  req.user = user;
  next();
});
