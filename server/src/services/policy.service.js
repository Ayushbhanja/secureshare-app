import mongoose from 'mongoose';
import { DlpPolicy } from '../models/DlpPolicy.model.js';
import { User } from '../models/User.model.js';
import {
  ALLOWED_FILE_EXTENSIONS,
  ENTROPY_THRESHOLD,
  RISK_THRESHOLDS,
} from '../config/dlpPolicy.js';
import { AppError } from '../utils/AppError.js';
import { logSecurityEvent } from './event.service.js';

export const DEFAULT_POLICY_SNAPSHOT = {
  key: 'default',
  blockThreshold: RISK_THRESHOLDS.high,
  redactThreshold: RISK_THRESHOLDS.medium,
  autoRedactDefault: true,
  entropyThreshold: ENTROPY_THRESHOLD,
  maxFileSizeMb: 5,
  enabledDetectors: {
    regex: true,
    entropy: true,
    luhn: true,
  },
};

export async function getActivePolicy() {
  if (mongoose.connection.readyState !== 1) {
    return { ...DEFAULT_POLICY_SNAPSHOT };
  }

  let policy = await DlpPolicy.findOne({ key: 'default' });
  if (!policy) {
    policy = await DlpPolicy.create({ key: 'default' });
  }
  return policy.toJSON();
}

export function getPolicyWithMetadata(policy) {
  return {
    ...policy,
    allowedExtensions: [...ALLOWED_FILE_EXTENSIONS],
  };
}

export async function updateActivePolicy({ adminUser, updates, reqMeta = {} }) {
  let policy = await DlpPolicy.findOne({ key: 'default' });
  if (!policy) {
    policy = await DlpPolicy.create({ key: 'default' });
  }

  const nextBlock = updates.blockThreshold ?? policy.blockThreshold;
  const nextRedact = updates.redactThreshold ?? policy.redactThreshold;

  if (nextRedact >= nextBlock) {
    throw new AppError(
      'Auto-redact threshold must be lower than the block threshold',
      400,
      'POLICY_THRESHOLD_INVALID',
    );
  }

  if (updates.blockThreshold !== undefined) policy.blockThreshold = updates.blockThreshold;
  if (updates.redactThreshold !== undefined) policy.redactThreshold = updates.redactThreshold;
  if (updates.autoRedactDefault !== undefined) {
    policy.autoRedactDefault = updates.autoRedactDefault;
  }
  if (updates.entropyThreshold !== undefined) policy.entropyThreshold = updates.entropyThreshold;
  if (updates.maxFileSizeMb !== undefined) policy.maxFileSizeMb = updates.maxFileSizeMb;
  if (updates.enabledDetectors) {
    policy.enabledDetectors = {
      regex: updates.enabledDetectors.regex ?? policy.enabledDetectors.regex,
      entropy: updates.enabledDetectors.entropy ?? policy.enabledDetectors.entropy,
      luhn: updates.enabledDetectors.luhn ?? policy.enabledDetectors.luhn,
    };
  }
  policy.updatedBy = adminUser._id;

  await policy.save();

  await logSecurityEvent({
    eventType: 'ADMIN_POLICY_UPDATED',
    severity: 'medium',
    userId: adminUser._id,
    actorEmail: adminUser.email,
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
    summary: `Updated organization DLP policy (block >= ${policy.blockThreshold}, redact >= ${policy.redactThreshold})`,
    metadata: {
      blockThreshold: policy.blockThreshold,
      redactThreshold: policy.redactThreshold,
      entropyThreshold: policy.entropyThreshold,
      enabledDetectors: policy.enabledDetectors,
    },
  });

  return policy.toJSON();
}

export async function updateUserProfile({ userId, fullName, department }) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User account not found', 404, 'AUTH_USER_NOT_FOUND');
  }

  if (fullName !== undefined) user.fullName = fullName;
  if (department !== undefined) user.department = department;

  await user.save();
  return user;
}
