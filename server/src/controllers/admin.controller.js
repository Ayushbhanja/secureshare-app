import { asyncHandler } from '../utils/asyncHandler.js';
import {
  listUsersForAdmin,
  updateUserStatusByAdmin,
  updateUserRoleByAdmin,
  listEventsForAdmin,
  resolveSecurityEventByAdmin,
} from '../services/admin.service.js';
import { getPolicyWithMetadata, updateActivePolicy } from '../services/policy.service.js';

function getRequestMeta(req) {
  return {
    ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown',
  };
}

export const adminHealth = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin RBAC access verified',
    data: {
      adminId: req.user._id,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

export const getAdminUsers = asyncHandler(async (req, res) => {
  const result = await listUsersForAdmin({ query: req.query });
  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
});

export const patchUserStatus = asyncHandler(async (req, res) => {
  const user = await updateUserStatusByAdmin({
    adminUser: req.user,
    targetUserId: req.params.userId,
    status: req.body.status,
    reqMeta: getRequestMeta(req),
  });

  res.status(200).json({
    success: true,
    message: `User account ${user.status === 'suspended' ? 'suspended' : 'reactivated'}`,
    data: { user },
  });
});

export const patchUserRole = asyncHandler(async (req, res) => {
  const user = await updateUserRoleByAdmin({
    adminUser: req.user,
    targetUserId: req.params.userId,
    role: req.body.role,
    reqMeta: getRequestMeta(req),
  });

  res.status(200).json({
    success: true,
    message: `User role updated to ${user.role}`,
    data: { user },
  });
});

export const getAdminEvents = asyncHandler(async (req, res) => {
  const result = await listEventsForAdmin({ query: req.query });
  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
});

export const patchAdminEvent = asyncHandler(async (req, res) => {
  const event = await resolveSecurityEventByAdmin({
    adminUser: req.user,
    eventId: req.params.eventId,
    resolutionStatus: req.body.resolutionStatus,
    resolutionNotes: req.body.resolutionNotes,
  });

  res.status(200).json({
    success: true,
    message: 'Security event updated',
    data: event,
  });
});

export const patchAdminPolicy = asyncHandler(async (req, res) => {
  const policy = await updateActivePolicy({
    adminUser: req.user,
    updates: req.body,
    reqMeta: getRequestMeta(req),
  });

  res.status(200).json({
    success: true,
    message: 'Organization DLP policy updated',
    data: getPolicyWithMetadata(policy),
  });
});
