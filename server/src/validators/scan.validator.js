import { z } from 'zod';
import { MAX_TEXT_LENGTH } from '../config/dlpPolicy.js';
import {
  RISK_LEVELS,
  SCAN_SOURCE_TYPES,
  SCAN_VERDICTS,
} from '../models/Scan.model.js';

export const textScanSchema = z
  .object({
    text: z.string().max(MAX_TEXT_LENGTH, `Text exceeds ${MAX_TEXT_LENGTH} character limit`).optional(),
    content: z.string().max(MAX_TEXT_LENGTH, `Content exceeds ${MAX_TEXT_LENGTH} character limit`).optional(),
    autoRedact: z.boolean().optional().default(true),
  })
  .refine((data) => Boolean((data.text ?? data.content ?? '').trim()), {
    message: 'Scan text content cannot be empty',
    path: ['text'],
  })
  .transform((data) => ({
    text: data.text ?? data.content,
    autoRedact: data.autoRedact,
  }));

export const scanHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  verdict: z.enum(SCAN_VERDICTS).optional(),
  riskLevel: z.enum(RISK_LEVELS).optional(),
  sourceType: z.enum(SCAN_SOURCE_TYPES).optional(),
});

export const scanIdParamSchema = z.object({
  scanId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid scan ID format'),
});
