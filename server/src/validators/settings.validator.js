import { z } from 'zod';

export const updateProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name cannot exceed 80 characters')
      .optional(),
    department: z
      .string()
      .trim()
      .min(1, 'Department cannot be empty')
      .max(60, 'Department cannot exceed 60 characters')
      .optional(),
  })
  .refine((data) => data.fullName !== undefined || data.department !== undefined, {
    message: 'Provide at least one profile field to update',
  });

export const updatePolicySchema = z.object({
  blockThreshold: z.coerce.number().int().min(20).max(100).optional(),
  redactThreshold: z.coerce.number().int().min(1).max(95).optional(),
  autoRedactDefault: z.boolean().optional(),
  entropyThreshold: z.coerce.number().min(3.0).max(7.5).optional(),
  maxFileSizeMb: z.coerce.number().int().min(1).max(25).optional(),
  enabledDetectors: z
    .object({
      regex: z.boolean().optional(),
      entropy: z.boolean().optional(),
      luhn: z.boolean().optional(),
    })
    .optional(),
});
