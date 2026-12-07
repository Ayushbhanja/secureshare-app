import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import {
  scanTextContent,
  scanFileContent,
  getUserScanHistory,
  getScanDetail,
  deleteScanRecord,
} from '../services/scan.service.js';

function getRequestMeta(req) {
  return {
    ipAddress: req.ip || req.socket?.remoteAddress || 'unknown',
    userAgent: req.get('user-agent') || 'unknown',
  };
}

function formatScanResponse(scan, dlpResult) {
  return {
    scanId: scan._id,
    sourceType: scan.sourceType,
    fileMetadata: scan.fileMetadata,
    contentHash: scan.contentHash,
    contentLength: scan.contentLength,
    riskScore: scan.riskScore,
    riskLevel: scan.riskLevel,
    verdict: scan.verdict,
    findings: scan.findings,
    breakdown: dlpResult.breakdown,
    maskedText: dlpResult.maskedText,
    processingTimeMs: scan.processingTimeMs,
    createdAt: scan.createdAt,
  };
}

export const scanText = asyncHandler(async (req, res) => {
  const { text, autoRedact } = req.body;
  const { scan, dlpResult } = await scanTextContent({
    user: req.user,
    text,
    autoRedact,
    reqMeta: getRequestMeta(req),
  });

  res.status(201).json({
    success: true,
    message: 'Text scan completed',
    data: formatScanResponse(scan, dlpResult),
  });
});

export const scanFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please attach a file under the "file" form field', 400, 'FILE_MISSING');
  }

  const autoRedact = req.body?.autoRedact !== 'false';
  const { scan, dlpResult } = await scanFileContent({
    user: req.user,
    file: req.file,
    autoRedact,
    reqMeta: getRequestMeta(req),
  });

  res.status(201).json({
    success: true,
    message: 'File scan completed',
    data: formatScanResponse(scan, dlpResult),
  });
});

export const listScans = asyncHandler(async (req, res) => {
  const result = await getUserScanHistory({
    userId: req.user._id,
    query: req.query,
  });

  res.status(200).json({
    success: true,
    data: result.items,
    meta: result.meta,
  });
});

export const getScanById = asyncHandler(async (req, res) => {
  const scan = await getScanDetail({
    scanId: req.params.scanId,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    data: scan,
  });
});

export const deleteScan = asyncHandler(async (req, res) => {
  await deleteScanRecord({
    scanId: req.params.scanId,
    user: req.user,
  });

  res.status(200).json({
    success: true,
    message: 'Scan deleted successfully',
  });
});
