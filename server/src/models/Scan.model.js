import mongoose from 'mongoose';

export const SCAN_SOURCE_TYPES = ['text', 'file'];
export const FINDING_CATEGORIES = [
  'PII',
  'FINANCIAL',
  'CREDENTIALS',
  'CONFIDENTIAL_KEYWORD',
  'HIGH_ENTROPY',
];
export const FINDING_SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const DETECTOR_TYPES = ['regex', 'entropy', 'context'];
export const RISK_LEVELS = ['safe', 'low', 'medium', 'high', 'critical'];
export const SCAN_VERDICTS = ['allowed', 'flagged', 'redacted', 'blocked'];

const findingSchema = new mongoose.Schema(
  {
    ruleId: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: FINDING_CATEGORIES,
      required: true,
    },
    severity: {
      type: String,
      enum: FINDING_SEVERITIES,
      required: true,
    },
    detectorType: {
      type: String,
      enum: DETECTOR_TYPES,
      required: true,
    },
    // Masked excerpt only; raw secrets are never persisted.
    maskedMatch: {
      type: String,
      required: true,
      maxlength: 200,
    },
    confidenceScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    location: {
      line: { type: Number, min: 1, default: 1 },
      startOffset: { type: Number, min: 0, required: true },
      endOffset: { type: Number, min: 0, required: true },
    },
  },
  { _id: false },
);

const fileMetadataSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    extension: { type: String, required: true, lowercase: true, trim: true },
    sizeBytes: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const scanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sourceType: {
      type: String,
      enum: SCAN_SOURCE_TYPES,
      required: true,
    },
    fileMetadata: {
      type: fileMetadataSchema,
      default: null,
    },
    contentHash: {
      type: String,
      required: true,
      match: [/^[a-f0-9]{64}$/i, 'contentHash must be a valid SHA-256 hex digest'],
    },
    contentLength: {
      type: Number,
      required: true,
      min: 0,
    },
    findings: {
      type: [findingSchema],
      default: [],
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: RISK_LEVELS,
      required: true,
    },
    verdict: {
      type: String,
      enum: SCAN_VERDICTS,
      required: true,
    },
    redactedPreview: {
      type: String,
      default: null,
      maxlength: 100000,
    },
    shareToken: {
      type: String,
      default: undefined,
    },
    shareExpiresAt: {
      type: Date,
      default: null,
    },
    processingTimeMs: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

scanSchema.index({ userId: 1, createdAt: -1 });
scanSchema.index({ riskLevel: 1, verdict: 1 });
scanSchema.index({ contentHash: 1 });
scanSchema.index({ shareToken: 1 }, { unique: true, sparse: true });

export const Scan = mongoose.model('Scan', scanSchema);
