import { User } from '../models/User.model.js';
import { Scan } from '../models/Scan.model.js';
import { SecurityEvent } from '../models/SecurityEvent.model.js';
import { AppError } from '../utils/AppError.js';
import { logSecurityEvent } from './event.service.js';

export async function listUsersForAdmin({ query }) {
  const { page = 1, limit = 15, search, role, status } = query;
  const filter = {};

  if (role) filter.role = role;
  if (status) filter.status = status;
  if (search) {
    const safeRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: safeRegex }, { email: safeRegex }, { department: safeRegex }];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const scanCounts =
    userIds.length > 0
      ? await Scan.aggregate([
          { $match: { userId: { $in: userIds } } },
          { $group: { _id: '$userId', count: { $sum: 1 } } },
        ])
      : [];

  const scanMap = new Map(scanCounts.map((s) => [String(s._id), s.count]));
  const items = users.map((u) => ({
    ...u.toJSON(),
    scanCount: scanMap.get(String(u._id)) || 0,
  }));

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function updateUserStatusByAdmin({ adminUser, targetUserId, status, reqMeta = {} }) {
  if (String(adminUser._id) === String(targetUserId)) {
    throw new AppError('You cannot suspend or alter your own account status', 400, 'SELF_ACTION_FORBIDDEN');
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('Target user not found', 404, 'USER_NOT_FOUND');
  }

  const previousStatus = targetUser.status;
  targetUser.status = status;
  if (status === 'suspended') {
    targetUser.tokenVersion += 1;
  }
  await targetUser.save();

  await logSecurityEvent({
    eventType: 'ADMIN_USER_SUSPENDED',
    severity: status === 'suspended' ? 'high' : 'info',
    userId: targetUser._id,
    actorEmail: adminUser.email,
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
    summary: `Admin changed ${targetUser.email} status from ${previousStatus} to ${status}`,
    metadata: {
      targetUserId: String(targetUser._id),
      targetEmail: targetUser.email,
      previousStatus,
      newStatus: status,
    },
  });

  return targetUser;
}

export async function updateUserRoleByAdmin({ adminUser, targetUserId, role, reqMeta = {} }) {
  if (String(adminUser._id) === String(targetUserId)) {
    throw new AppError('You cannot change your own admin role', 400, 'SELF_ACTION_FORBIDDEN');
  }

  const targetUser = await User.findById(targetUserId);
  if (!targetUser) {
    throw new AppError('Target user not found', 404, 'USER_NOT_FOUND');
  }

  const previousRole = targetUser.role;
  targetUser.role = role;
  targetUser.tokenVersion += 1;
  await targetUser.save();

  await logSecurityEvent({
    eventType: 'ADMIN_ROLE_CHANGED',
    severity: 'medium',
    userId: targetUser._id,
    actorEmail: adminUser.email,
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
    summary: `Admin changed ${targetUser.email} role from ${previousRole} to ${role}`,
    metadata: {
      targetUserId: String(targetUser._id),
      targetEmail: targetUser.email,
      previousRole,
      newRole: role,
    },
  });

  return targetUser;
}

export async function listEventsForAdmin({ query }) {
  const { page = 1, limit = 20, severity, resolutionStatus, eventType } = query;
  const filter = {};

  if (severity) filter.severity = severity;
  if (resolutionStatus) filter.resolutionStatus = resolutionStatus;
  if (eventType) filter.eventType = eventType;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    SecurityEvent.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'fullName email department')
      .populate('resolvedBy', 'fullName email'),
    SecurityEvent.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function resolveSecurityEventByAdmin({
  adminUser,
  eventId,
  resolutionStatus,
  resolutionNotes = '',
}) {
  const event = await SecurityEvent.findById(eventId);
  if (!event) {
    throw new AppError('Security event not found', 404, 'EVENT_NOT_FOUND');
  }

  event.resolutionStatus = resolutionStatus;
  event.resolutionNotes = resolutionNotes || null;

  if (resolutionStatus === 'resolved' || resolutionStatus === 'false_positive') {
    event.resolvedBy = adminUser._id;
    event.resolvedAt = new Date();
  } else {
    event.resolvedBy = null;
    event.resolvedAt = null;
  }

  await event.save();

  return SecurityEvent.findById(event._id)
    .populate('userId', 'fullName email department')
    .populate('resolvedBy', 'fullName email');
}
