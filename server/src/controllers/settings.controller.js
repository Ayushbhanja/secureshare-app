import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getActivePolicy,
  getPolicyWithMetadata,
  updateUserProfile,
} from '../services/policy.service.js';

export const getPolicySettings = asyncHandler(async (_req, res) => {
  const policy = await getActivePolicy();

  res.status(200).json({
    success: true,
    data: getPolicyWithMetadata(policy),
  });
});

export const patchProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile({
    userId: req.user._id,
    fullName: req.body.fullName,
    department: req.body.department,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});
