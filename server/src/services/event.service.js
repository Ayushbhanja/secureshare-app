import { SecurityEvent } from '../models/SecurityEvent.model.js';
import { logger } from '../utils/logger.js';

/**
 * Persists an immutable SecurityEvent audit record.
 * Never throws so security logging failures do not break primary request flows.
 */
export async function logSecurityEvent({
  eventType,
  severity = 'info',
  userId = null,
  scanId = null,
  actorEmail,
  ipAddress = 'unknown',
  userAgent = 'unknown',
  summary,
  metadata = {},
}) {
  try {
    return await SecurityEvent.create({
      eventType,
      severity,
      userId,
      scanId,
      actorEmail: actorEmail || 'anonymous',
      ipAddress,
      userAgent,
      summary,
      metadata,
    });
  } catch (error) {
    logger.error('Failed to persist SecurityEvent', {
      eventType,
      message: error.message,
    });
    return null;
  }
}
