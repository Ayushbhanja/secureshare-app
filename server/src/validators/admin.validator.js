import { z } from 'zod';
import { USER_ROLES, USER_STATUSES } from '../models/User.model.js';
import {
  EVENT_SEVERITIES,
  RESOLUTION_STATUSES,
  SECURITY_EVENT_TYPES,
} from '../models/SecurityEvent.model.js';

export const adminUserListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(15),
  search: z.string().trim().max(100).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
});

export const adminUserIdParamSchema = z.object({
  userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID format'),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(USER_STATUSES),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(USER_ROLES),
});

export const adminEventListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  severity: z.enum(EVENT_SEVERITIES).optional(),
  resolutionStatus: z.enum(RESOLUTION_STATUSES).optional(),
  eventType: z.enum(SECURITY_EVENT_TYPES).optional(),
});

export const adminEventIdParamSchema = z.object({
  eventId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid event ID format'),
});

export const resolveEventSchema = z.object({
  resolutionStatus: z.enum(RESOLUTION_STATUSES),
  resolutionNotes: z.string().trim().max(1000).optional().default(''),
});
