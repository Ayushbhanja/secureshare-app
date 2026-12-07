import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createShareLink,
  listUserShareLinks,
  revokeShareLink,
  deleteShareLink,
  getPublicShareByToken,
} from '../services/share.service.js';

function getRequestMeta(req) {
  return {
    ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown',
  };
}

export const createShare = asyncHandler(async (req, res) => {
  const link = await createShareLink({
    user: req.user,
    ...req.body,
    reqMeta: getRequestMeta(req),
  });

  res.status(201).json({
    success: true,
    message: 'SecureShare link created',
    data: link,
  });
});

export const listShares = asyncHandler(async (req, res) => {
  const result = await listUserShareLinks({
    userId: req.user._id,
    query: req.query,
  });

  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
});

export const revokeShare = asyncHandler(async (req, res) => {
  const link = await revokeShareLink({
    shareId: req.params.shareId,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    message: 'SecureShare link revoked',
    data: link,
  });
});

export const removeShare = asyncHandler(async (req, res) => {
  await deleteShareLink({
    shareId: req.params.shareId,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    message: 'SecureShare link deleted',
  });
});

export const getPublicShare = asyncHandler(async (req, res) => {
  const data = await getPublicShareByToken({
    token: req.params.token,
    reqMeta: getRequestMeta(req),
  });

  res.status(200).json({
    success: true,
    data,
  });
});
