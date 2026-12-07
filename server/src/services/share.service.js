import { Scan } from '../models/Scan.model.js';
import { ShareLink } from '../models/ShareLink.model.js';
import { AppError } from '../utils/AppError.js';
import { generateSecureToken } from '../utils/crypto.js';
import { logSecurityEvent } from './event.service.js';

export function computeShareStatus(link, now = new Date()) {
  if (link.isRevoked) return 'revoked';
  if (link.expiresAt && new Date(link.expiresAt) <= now) return 'expired';
  if (link.maxViews !== null && link.maxViews !== undefined && link.viewCount >= link.maxViews) {
    return 'exhausted';
  }
  return 'active';
}

export async function createShareLink({
  user,
  scanId,
  label,
  expiresInHours = 24,
  maxViews = null,
  allowDownload = true,
  reqMeta = {},
}) {
  const scan = await Scan.findById(scanId);
  if (!scan) {
    throw new AppError('Scan record not found', 404, 'SCAN_NOT_FOUND');
  }

  const isOwner = String(scan.userId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new AppError('You do not have permission to share this scan', 403, 'AUTH_FORBIDDEN');
  }

  if (scan.redactedPreview === null || scan.redactedPreview === undefined) {
    throw new AppError(
      'This scan does not have a sanitized preview available to share',
      400,
      'SHARE_PREVIEW_UNAVAILABLE',
    );
  }

  const token = generateSecureToken(24);
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);
  const resolvedLabel =
    label || scan.fileMetadata?.originalName || `Sanitized ${scan.sourceType} payload`;

  const shareLink = await ShareLink.create({
    userId: user._id,
    scanId: scan._id,
    token,
    label: resolvedLabel,
    expiresAt,
    maxViews,
    allowDownload,
  });

  scan.shareToken = token;
  scan.shareExpiresAt = expiresAt;
  await scan.save();

  await logSecurityEvent({
    eventType: 'SHARE_LINK_CREATED',
    severity: scan.riskScore >= 60 ? 'medium' : 'info',
    userId: user._id,
    scanId: scan._id,
    actorEmail: user.email,
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
    summary: `Created sanitized SecureShare link (${expiresInHours}h expiry)`,
    metadata: {
      shareId: String(shareLink._id),
      expiresAt: expiresAt.toISOString(),
      maxViews,
      verdict: scan.verdict,
      riskScore: scan.riskScore,
    },
  });

  const populated = await ShareLink.findById(shareLink._id).populate(
    'scanId',
    'sourceType fileMetadata riskScore riskLevel verdict contentLength contentHash findings createdAt',
  );

  return {
    ...populated.toJSON(),
    status: computeShareStatus(populated),
  };
}

export async function listUserShareLinks({ userId, query }) {
  const { page = 1, limit = 12 } = query;
  const skip = (page - 1) * limit;

  const [links, total] = await Promise.all([
    ShareLink.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate(
        'scanId',
        'sourceType fileMetadata riskScore riskLevel verdict contentLength contentHash findings createdAt',
      ),
    ShareLink.countDocuments({ userId }),
  ]);

  const now = new Date();
  const items = links.map((link) => ({
    ...link.toJSON(),
    status: computeShareStatus(link, now),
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

export async function revokeShareLink({ shareId, user }) {
  const link = await ShareLink.findById(shareId);
  if (!link) {
    throw new AppError('Share link not found', 404, 'SHARE_NOT_FOUND');
  }

  const isOwner = String(link.userId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new AppError('You do not have permission to revoke this link', 403, 'AUTH_FORBIDDEN');
  }

  if (!link.isRevoked) {
    link.isRevoked = true;
    link.revokedAt = new Date();
    await link.save();
  }

  return {
    ...link.toJSON(),
    status: computeShareStatus(link),
  };
}

export async function deleteShareLink({ shareId, user }) {
  const link = await ShareLink.findById(shareId);
  if (!link) {
    throw new AppError('Share link not found', 404, 'SHARE_NOT_FOUND');
  }

  const isOwner = String(link.userId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new AppError('You do not have permission to delete this link', 403, 'AUTH_FORBIDDEN');
  }

  await link.deleteOne();
}

export async function getPublicShareByToken({ token, reqMeta = {} }) {
  const link = await ShareLink.findOne({ token })
    .populate(
      'scanId',
      'sourceType fileMetadata contentHash contentLength riskScore riskLevel verdict redactedPreview findings createdAt',
    )
    .populate('userId', 'fullName department email');

  if (!link || !link.scanId) {
    throw new AppError('SecureShare link not found', 404, 'SHARE_NOT_FOUND');
  }

  if (link.isRevoked) {
    throw new AppError('This SecureShare link has been revoked by the owner', 410, 'SHARE_REVOKED');
  }

  if (link.expiresAt <= new Date()) {
    throw new AppError('This SecureShare link has expired', 410, 'SHARE_EXPIRED');
  }

  if (link.maxViews !== null && link.viewCount >= link.maxViews) {
    throw new AppError(
      'This SecureShare link has reached its maximum view limit',
      410,
      'SHARE_VIEW_LIMIT_REACHED',
    );
  }

  const updated = await ShareLink.findOneAndUpdate(
    {
      _id: link._id,
      isRevoked: false,
      expiresAt: { $gt: new Date() },
      ...(link.maxViews !== null ? { viewCount: { $lt: link.maxViews } } : {}),
    },
    {
      $inc: { viewCount: 1 },
      $set: { lastAccessedAt: new Date() },
    },
    { new: true },
  );

  if (!updated) {
    throw new AppError('SecureShare link is no longer active', 410, 'SHARE_EXPIRED');
  }

  await logSecurityEvent({
    eventType: 'SHARE_LINK_ACCESSED',
    severity: 'info',
    userId: link.userId?._id || null,
    scanId: link.scanId._id,
    actorEmail: link.userId?.email || 'external-viewer',
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
    summary: `Sanitized SecureShare link accessed (${updated.viewCount}${updated.maxViews ? `/${updated.maxViews}` : ''} views)`,
    metadata: {
      shareId: String(link._id),
      label: link.label,
      viewCount: updated.viewCount,
    },
  });

  const scan = link.scanId;

  return {
    label: link.label,
    allowDownload: link.allowDownload,
    expiresAt: link.expiresAt,
    maxViews: link.maxViews,
    viewCount: updated.viewCount,
    sharedBy: {
      fullName: link.userId?.fullName || 'SecureShare User',
      department: link.userId?.department || 'General',
    },
    scan: {
      sourceType: scan.sourceType,
      fileName: scan.fileMetadata?.originalName || null,
      contentHash: scan.contentHash,
      contentLength: scan.contentLength,
      riskScore: scan.riskScore,
      riskLevel: scan.riskLevel,
      verdict: scan.verdict,
      findingsCount: scan.findings?.length || 0,
      redactedPreview: scan.redactedPreview,
      createdAt: scan.createdAt,
    },
  };
}
