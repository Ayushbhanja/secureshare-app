import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  registerUser,
  loginUser,
  refreshSession,
  logoutUser,
  changeUserPassword,
} from '../services/auth.service.js';

const REFRESH_COOKIE_NAME = 'secureshare_rt';
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.IS_PROD || env.COOKIE_SAME_SITE === 'none',
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: REFRESH_MAX_AGE_MS,
    path: '/api/v1/auth',
  };
}

function getRequestMeta(req) {
  return {
    ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown',
  };
}

export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await registerUser(req.body);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Account registered successfully',
    data: {
      user,
      accessToken,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body, getRequestMeta(req));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Signed in successfully',
    data: {
      user,
      accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const tokenFromCookie = req.cookies?.[REFRESH_COOKIE_NAME];
  const { user, accessToken, refreshToken } = await refreshSession(tokenFromCookie);

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Session refreshed',
    data: {
      user,
      accessToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await logoutUser(req.user._id);
  res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

export const updatePassword = asyncHandler(async (req, res) => {
  await changeUserPassword(req.user._id, req.body);
  res.clearCookie(REFRESH_COOKIE_NAME, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Password updated. Please sign in again with your new password.',
  });
});
