import {
  RISK_THRESHOLDS,
  RULE_WEIGHT_OVERRIDES,
  SEVERITY_WEIGHTS,
} from '../config/dlpPolicy.js';

const SEVERITY_PRIORITY = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

/**
 * Resolves overlapping match spans by keeping higher-severity (then longer) findings.
 */
export function resolveOverlaps(rawFindings) {
  const sorted = [...rawFindings].sort((a, b) => {
    const sevDiff = SEVERITY_PRIORITY[b.severity] - SEVERITY_PRIORITY[a.severity];
    if (sevDiff !== 0) return sevDiff;
    const lenA = a.location.endOffset - a.location.startOffset;
    const lenB = b.location.endOffset - b.location.startOffset;
    if (lenB !== lenA) return lenB - lenA;
    return a.location.startOffset - b.location.startOffset;
  });

  const accepted = [];
  for (const candidate of sorted) {
    const overlaps = accepted.some(
      (item) =>
        candidate.location.startOffset < item.location.endOffset &&
        candidate.location.endOffset > item.location.startOffset,
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  return accepted.sort((a, b) => a.location.startOffset - b.location.startOffset);
}

/**
 * Computes weighted riskScore (0-100), riskLevel, and policy verdict from findings.
 */
export function calculateRiskScore(findings, { autoRedact = true, policy = null } = {}) {
  if (!findings || findings.length === 0) {
    return {
      riskScore: 0,
      riskLevel: 'safe',
      verdict: 'allowed',
      breakdown: {
        totalFindings: 0,
        bySeverity: { low: 0, medium: 0, high: 0, critical: 0 },
        byCategory: {},
      },
    };
  }

  const bySeverity = { low: 0, medium: 0, high: 0, critical: 0 };
  const byCategory = {};

  // Sort highest severity first so primary threat establishes base score,
  // while subsequent findings add diminishing increments.
  const ordered = [...findings].sort(
    (a, b) => SEVERITY_PRIORITY[b.severity] - SEVERITY_PRIORITY[a.severity],
  );

  let rawScore = 0;
  ordered.forEach((finding, idx) => {
    bySeverity[finding.severity] = (bySeverity[finding.severity] || 0) + 1;
    byCategory[finding.category] = (byCategory[finding.category] || 0) + 1;

    const baseWeight =
      RULE_WEIGHT_OVERRIDES[finding.ruleId] ?? SEVERITY_WEIGHTS[finding.severity] ?? 15;
    const confidenceFactor = (finding.confidenceScore ?? 85) / 100;
    const multiplier = idx === 0 ? 1 : 0.35;
    rawScore += baseWeight * confidenceFactor * multiplier;
  });

  const riskScore = Math.min(100, Math.round(rawScore));

  const blockThreshold = policy?.blockThreshold ?? RISK_THRESHOLDS.high;
  const redactThreshold = policy?.redactThreshold ?? RISK_THRESHOLDS.medium;

  let riskLevel = 'low';
  if (riskScore >= RISK_THRESHOLDS.critical) riskLevel = 'critical';
  else if (riskScore >= blockThreshold) riskLevel = 'high';
  else if (riskScore >= redactThreshold) riskLevel = 'medium';

  let verdict = 'allowed';
  if (riskScore >= blockThreshold) {
    verdict = 'blocked';
  } else if (riskScore >= redactThreshold) {
    verdict = autoRedact ? 'redacted' : 'flagged';
  }

  return {
    riskScore,
    riskLevel,
    verdict,
    breakdown: {
      totalFindings: findings.length,
      bySeverity,
      byCategory,
    },
  };
}
