import bcrypt from 'bcryptjs';
import { User } from '../models/User.model.js';
import { AppError } from '../utils/AppError.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/crypto.js';
import { logSecurityEvent } from './event.service.js';

const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export async function registerUser({ fullName, email, password, department }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_IN_USE');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // Public registration always assigns 'user' role to prevent privilege escalation.
  const user = await User.create({
    fullName,
    email,
    passwordHash,
    department: department || 'General',
    role: 'user',
    status: 'active',
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return { user, accessToken, refreshToken };
}

export async function loginUser({ email, password }, reqMeta = {}) {
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    await logSecurityEvent({
      eventType: 'AUTH_FAILED_LOGIN',
      severity: 'low',
      actorEmail: email,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      summary: 'Failed login attempt for unknown email address',
    });
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  if (user.status !== 'active') {
    throw new AppError('Account is suspended. Contact your administrator.', 403, 'AUTH_SUSPENDED');
  }

  if (user.isLocked()) {
    throw new AppError(
      'Account temporarily locked due to multiple failed login attempts. Try again later.',
      423,
      'AUTH_ACCOUNT_LOCKED',
    );
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    user.failedLoginAttempts += 1;

    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      await user.save();

      await logSecurityEvent({
        eventType: 'AUTH_ACCOUNT_LOCKED',
        severity: 'high',
        userId: user._id,
        actorEmail: user.email,
        ipAddress: reqMeta.ipAddress,
        userAgent: reqMeta.userAgent,
        summary: `Account locked for 15 minutes after ${MAX_FAILED_ATTEMPTS} failed login attempts`,
        metadata: { failedLoginAttempts: user.failedLoginAttempts },
      });

      throw new AppError(
        'Too many failed login attempts. Account locked for 15 minutes.',
        423,
        'AUTH_ACCOUNT_LOCKED',
      );
    }

    await user.save();

    await logSecurityEvent({
      eventType: 'AUTH_FAILED_LOGIN',
      severity: 'low',
      userId: user._id,
      actorEmail: user.email,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      summary: 'Failed login attempt (invalid password)',
      metadata: { failedLoginAttempts: user.failedLoginAttempts },
    });

    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return { user, accessToken, refreshToken };
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new AppError('Refresh token is missing', 401, 'REFRESH_TOKEN_MISSING');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401, 'REFRESH_TOKEN_INVALID');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new AppError('Invalid refresh token payload', 401, 'REFRESH_TOKEN_INVALID');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('User account no longer exists', 401, 'AUTH_USER_NOT_FOUND');
  }

  if (user.status !== 'active') {
    throw new AppError('Account is suspended', 403, 'AUTH_SUSPENDED');
  }

  if (decoded.tokenVersion !== user.tokenVersion) {
    throw new AppError('Refresh session has been revoked', 401, 'AUTH_SESSION_REVOKED');
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  return { user, accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logoutUser(userId) {
  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found', 404, 'AUTH_USER_NOT_FOUND');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.tokenVersion += 1;
  await user.save();
}
