import mongoose from 'mongoose';
import { ENTROPY_THRESHOLD, RISK_THRESHOLDS } from '../config/dlpPolicy.js';

const dlpPolicySchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    blockThreshold: {
      type: Number,
      default: RISK_THRESHOLDS.high,
      min: 20,
      max: 100,
    },
    redactThreshold: {
      type: Number,
      default: RISK_THRESHOLDS.medium,
      min: 1,
      max: 95,
    },
    autoRedactDefault: {
      type: Boolean,
      default: true,
    },
    entropyThreshold: {
      type: Number,
      default: ENTROPY_THRESHOLD,
      min: 3.0,
      max: 7.5,
    },
    maxFileSizeMb: {
      type: Number,
      default: 5,
      min: 1,
      max: 25,
    },
    enabledDetectors: {
      regex: { type: Boolean, default: true },
      entropy: { type: Boolean, default: true },
      luhn: { type: Boolean, default: true },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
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

export const DlpPolicy = mongoose.model('DlpPolicy', dlpPolicySchema);
