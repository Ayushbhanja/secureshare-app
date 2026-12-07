import mongoose from 'mongoose';
import { Scan } from '../models/Scan.model.js';
import { SecurityEvent } from '../models/SecurityEvent.model.js';

function resolveScopeMatch(user, scope) {
  if (scope === 'org' && user.role === 'admin') {
    return {};
  }
  return { userId: new mongoose.Types.ObjectId(user._id) };
}

export async function getDashboardSummary({ user, scope = 'me' }) {
  const matchFilter = resolveScopeMatch(user, scope);

  const [scanStats, eventCount] = await Promise.all([
    Scan.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalScans: { $sum: 1 },
          threatsFound: {
            $sum: { $size: { $ifNull: ['$findings', []] } },
          },
          criticalThreats: {
            $sum: {
              $size: {
                $filter: {
                  input: { $ifNull: ['$findings', []] },
                  as: 'f',
                  cond: { $eq: ['$$f.severity', 'critical'] },
                },
              },
            },
          },
          blockedCount: {
            $sum: { $cond: [{ $eq: ['$verdict', 'blocked'] }, 1, 0] },
          },
          redactedCount: {
            $sum: {
              $cond: [{ $in: ['$verdict', ['redacted', 'blocked']] }, 1, 0],
            },
          },
          avgRiskScore: { $avg: '$riskScore' },
        },
      },
    ]),
    SecurityEvent.countDocuments({
      ...(matchFilter.userId ? { userId: matchFilter.userId } : {}),
      resolutionStatus: 'open',
    }),
  ]);

  const stats = scanStats[0] || {
    totalScans: 0,
    threatsFound: 0,
    criticalThreats: 0,
    blockedCount: 0,
    redactedCount: 0,
    avgRiskScore: 0,
  };

  return {
    totalScans: stats.totalScans,
    threatsFound: stats.threatsFound,
    criticalThreats: stats.criticalThreats,
    blockedCount: stats.blockedCount,
    redactedCount: stats.redactedCount,
    avgRiskScore: Math.round(stats.avgRiskScore || 0),
    openAlerts: eventCount,
  };
}

export async function getDashboardTrends({ user, scope = 'me', days = 7 }) {
  const safeDays = days === 30 ? 30 : 7;
  const matchFilter = resolveScopeMatch(user, scope);

  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - (safeDays - 1));

  const aggregated = await Scan.aggregate([
    {
      $match: {
        ...matchFilter,
        createdAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        },
        totalScans: { $sum: 1 },
        threatsCount: {
          $sum: {
            $cond: [{ $gt: [{ $size: { $ifNull: ['$findings', []] } }, 0] }, 1, 0],
          },
        },
        blockedCount: {
          $sum: { $cond: [{ $eq: ['$verdict', 'blocked'] }, 1, 0] },
        },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const byDate = new Map(aggregated.map((item) => [item._id, item]));
  const series = [];

  for (let i = 0; i < safeDays; i += 1) {
    const d = new Date(startDate);
    d.setUTCDate(startDate.getUTCDate() + i);
    const isoDate = d.toISOString().slice(0, 10);
    const entry = byDate.get(isoDate);

    series.push({
      date: isoDate,
      label: d.toLocaleDateString('en-US', {
        weekday: safeDays === 7 ? 'short' : undefined,
        month: safeDays === 30 ? 'short' : undefined,
        day: safeDays === 30 ? 'numeric' : undefined,
        timeZone: 'UTC',
      }),
      totalScans: entry?.totalScans || 0,
      threatsCount: entry?.threatsCount || 0,
      blockedCount: entry?.blockedCount || 0,
    });
  }

  return series;
}

export async function getDashboardCategories({ user, scope = 'me' }) {
  const matchFilter = resolveScopeMatch(user, scope);

  const grouped = await Scan.aggregate([
    { $match: matchFilter },
    { $unwind: '$findings' },
    {
      $group: {
        _id: '$findings.category',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  const totalFindings = grouped.reduce((acc, g) => acc + g.count, 0);

  return grouped.map((item) => ({
    category: item._id,
    count: item.count,
    percentage: totalFindings > 0 ? Math.round((item.count / totalFindings) * 100) : 0,
  }));
}

export async function getRecentAlerts({ user, scope = 'me', limit = 10 }) {
  const matchFilter = resolveScopeMatch(user, scope);
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);

  return SecurityEvent.find(matchFilter)
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .select('eventType severity summary metadata resolutionStatus createdAt scanId');
}
