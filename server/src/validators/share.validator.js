import { z } from 'zod';

export const createShareSchema = z.object({
  scanId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid scan ID format'),
  label: z
    .string()
    .trim()
    .min(1, 'Label cannot be empty')
    .max(120, 'Label cannot exceed 120 characters')
    .optional(),
  expiresInHours: z.coerce.number().int().min(1).max(720).default(24),
  maxViews: z
    .union([z.coerce.number().int().min(1).max(1000), z.null(), z.literal('')])
    .optional()
    .transform((val) => (val === '' || val === undefined ? null : val)),
  allowDownload: z.boolean().optional().default(true),
});

export const shareListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const shareIdParamSchema = z.object({
  shareId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid share link ID format'),
});

export const shareTokenParamSchema = z.object({
  token: z
    .string()
    .trim()
    .min(16, 'Invalid share token')
    .max(128, 'Invalid share token')
    .regex(/^[A-Za-z0-9_-]+$/, 'Invalid share token format'),
});
