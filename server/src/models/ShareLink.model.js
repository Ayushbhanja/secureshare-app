import mongoose from 'mongoose';

const shareLinkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scan',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: [120, 'Label cannot exceed 120 characters'],
      default: 'Sanitized Payload Share',
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    maxViews: {
      type: Number,
      min: 1,
      max: 1000,
      default: null,
    },
    viewCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    allowDownload: {
      type: Boolean,
      default: true,
    },
    isRevoked: {
      type: Boolean,
      default: false,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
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

shareLinkSchema.index({ userId: 1, createdAt: -1 });
shareLinkSchema.index({ scanId: 1 });

export const ShareLink = mongoose.model('ShareLink', shareLinkSchema);
