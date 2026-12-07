import mongoose from 'mongoose';

export const SECURITY_EVENT_TYPES = [
  'DLP_VIOLATION_BLOCKED',
  'DLP_HIGH_RISK_FLAGGED',
  'FILE_VALIDATION_REJECTED',
  'AUTH_FAILED_LOGIN',
  'AUTH_ACCOUNT_LOCKED',
  'SHARE_LINK_CREATED',
  'SHARE_LINK_ACCESSED',
  'ADMIN_USER_SUSPENDED',
  'ADMIN_ROLE_CHANGED',
  'ADMIN_POLICY_UPDATED',
];

export const EVENT_SEVERITIES = ['info', 'low', 'medium', 'high', 'critical'];
export const RESOLUTION_STATUSES = ['open', 'investigating', 'resolved', 'false_positive'];

const securityEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: SECURITY_EVENT_TYPES,
      required: true,
    },
    severity: {
      type: String,
      enum: EVENT_SEVERITIES,
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scan',
      default: null,
    },
    actorEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      required: true,
      trim: true,
    },
    userAgent: {
      type: String,
      default: 'unknown',
      maxlength: 512,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    resolutionStatus: {
      type: String,
      enum: RESOLUTION_STATUSES,
      default: 'open',
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolutionNotes: {
      type: String,
      default: null,
      maxlength: 1000,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

securityEventSchema.index({ severity: 1, resolutionStatus: 1, createdAt: -1 });
securityEventSchema.index({ userId: 1, createdAt: -1 });
securityEventSchema.index({ eventType: 1, createdAt: -1 });

export const SecurityEvent = mongoose.model('SecurityEvent', securityEventSchema);
