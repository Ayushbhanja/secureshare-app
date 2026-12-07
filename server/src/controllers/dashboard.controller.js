import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getDashboardSummary,
  getDashboardTrends,
  getDashboardCategories,
  getRecentAlerts,
} from '../services/dashboard.service.js';

export const summary = asyncHandler(async (req, res) => {
  const data = await getDashboardSummary({
    user: req.user,
    scope: req.query.scope,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const trends = asyncHandler(async (req, res) => {
  const days = Number(req.query.days) === 30 ? 30 : 7;
  const data = await getDashboardTrends({
    user: req.user,
    scope: req.query.scope,
    days,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const categories = asyncHandler(async (req, res) => {
  const data = await getDashboardCategories({
    user: req.user,
    scope: req.query.scope,
  });

  res.status(200).json({
    success: true,
    data,
  });
});

export const recentAlerts = asyncHandler(async (req, res) => {
  const data = await getRecentAlerts({
    user: req.user,
    scope: req.query.scope,
    limit: req.query.limit,
  });

  res.status(200).json({
    success: true,
    data,
  });
});
