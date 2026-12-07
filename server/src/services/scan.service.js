import { Scan } from '../models/Scan.model.js';
import { runDlpScan } from '../dlp/index.js';
import { extractTextFromFile } from '../dlp/fileExtractor.js';
import { AppError } from '../utils/AppError.js';
import { logSecurityEvent } from './event.service.js';
import { getActivePolicy } from './policy.service.js';

const MAX_STORED_PREVIEW_LENGTH = 100_000;

async function persistScanAndAudit({
  user,
  sourceType,
  fileMetadata = null,
  dlpResult,
  reqMeta = {},
}) {
  const storedPreview = dlpResult.maskedText.slice(0, MAX_STORED_PREVIEW_LENGTH);

  const scan = await Scan.create({
    userId: user._id,
    sourceType,
    fileMetadata,
    contentHash: dlpResult.contentHash,
    contentLength: dlpResult.contentLength,
    findings: dlpResult.findings,
    riskScore: dlpResult.riskScore,
    riskLevel: dlpResult.riskLevel,
    verdict: dlpResult.verdict,
    redactedPreview: storedPreview,
    processingTimeMs: dlpResult.processingTimeMs,
  });

  if (dlpResult.verdict === 'blocked' || dlpResult.riskLevel === 'critical') {
    await logSecurityEvent({
      eventType: 'DLP_VIOLATION_BLOCKED',
      severity: dlpResult.riskLevel === 'critical' ? 'critical' : 'high',
      userId: user._id,
      scanId: scan._id,
      actorEmail: user.email,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      summary: `Blocked ${sourceType} scan (${dlpResult.findings.length} finding(s), risk score ${dlpResult.riskScore})`,
      metadata: {
        sourceType,
        fileName: fileMetadata?.originalName || null,
        riskScore: dlpResult.riskScore,
        findingCount: dlpResult.findings.length,
        ruleIds: [...new Set(dlpResult.findings.map((f) => f.ruleId))],
      },
    });
  } else if (dlpResult.verdict === 'flagged' || dlpResult.verdict === 'redacted') {
    await logSecurityEvent({
      eventType: 'DLP_HIGH_RISK_FLAGGED',
      severity: 'medium',
      userId: user._id,
      scanId: scan._id,
      actorEmail: user.email,
      ipAddress: reqMeta.ipAddress,
      userAgent: reqMeta.userAgent,
      summary: `Flagged/redacted ${sourceType} scan (${dlpResult.findings.length} finding(s), risk score ${dlpResult.riskScore})`,
      metadata: {
        sourceType,
        fileName: fileMetadata?.originalName || null,
        riskScore: dlpResult.riskScore,
        findingCount: dlpResult.findings.length,
        ruleIds: [...new Set(dlpResult.findings.map((f) => f.ruleId))],
      },
    });
  }

  return { scan, dlpResult };
}

export async function scanTextContent({ user, text, autoRedact = true, reqMeta = {} }) {
  const policy = await getActivePolicy();
  const dlpResult = runDlpScan({ text, autoRedact, policy });
  return persistScanAndAudit({
    user,
    sourceType: 'text',
    dlpResult,
    reqMeta,
  });
}

export async function scanFileContent({ user, file, autoRedact = true, reqMeta = {} }) {
  const policy = await getActivePolicy();
  const { text, fileMetadata } = extractTextFromFile(file);
  const dlpResult = runDlpScan({ text, autoRedact, policy });

  return persistScanAndAudit({
    user,
    sourceType: 'file',
    fileMetadata,
    dlpResult,
    reqMeta,
  });
}

export async function getUserScanHistory({ userId, query }) {
  const { page = 1, limit = 10, verdict, riskLevel, sourceType } = query;
  const filter = { userId };

  if (verdict) filter.verdict = verdict;
  if (riskLevel) filter.riskLevel = riskLevel;
  if (sourceType) filter.sourceType = sourceType;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Scan.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-redactedPreview'),
    Scan.countDocuments(filter),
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

export async function getScanDetail({ scanId, user }) {
  const scan = await Scan.findById(scanId);
  if (!scan) {
    throw new AppError('Scan record not found', 404, 'SCAN_NOT_FOUND');
  }

  const isOwner = String(scan.userId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new AppError('You do not have access to this scan', 403, 'AUTH_FORBIDDEN');
  }

  return scan;
}

export async function deleteScanRecord({ scanId, user }) {
  const scan = await Scan.findById(scanId);
  if (!scan) {
    throw new AppError('Scan record not found', 404, 'SCAN_NOT_FOUND');
  }

  const isOwner = String(scan.userId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new AppError('You do not have permission to delete this scan', 403, 'AUTH_FORBIDDEN');
  }

  await scan.deleteOne();
}
