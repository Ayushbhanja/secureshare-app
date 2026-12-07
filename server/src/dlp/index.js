import { sha256 } from '../utils/crypto.js';
import { detectWithRegex } from './detectors/regexDetector.js';
import { detectHighEntropyTokens } from './detectors/entropyDetector.js';
import { calculateRiskScore, resolveOverlaps } from './riskScorer.js';
import { maskSensitiveValue, maskTextContent } from './redactor.js';

/**
 * Runs the full Intelligent DLP pipeline on plain text:
 * regex + Luhn validation -> entropy analysis -> overlap resolution
 * -> masking -> weighted risk scoring.
 */
export function runDlpScan({ text, autoRedact = true, policy = null }) {
  const startedAt = performance.now();
  const detectors = policy?.enabledDetectors || { regex: true, entropy: true, luhn: true };

  let regexMatches = detectors.regex !== false ? detectWithRegex(text) : [];
  if (detectors.luhn === false) {
    regexMatches = regexMatches.filter((m) => m.ruleId !== 'FIN_CREDIT_CARD');
  }

  const entropyMatches =
    detectors.entropy !== false
      ? detectHighEntropyTokens(text, regexMatches, {
          entropyThreshold: policy?.entropyThreshold,
        })
      : [];
  const merged = resolveOverlaps([...regexMatches, ...entropyMatches]);

  const sanitizedFindings = merged.map((finding) => {
    const maskedMatch = maskSensitiveValue(
      finding.rawValue,
      finding.ruleId,
      finding.category,
    );

    return {
      ruleId: finding.ruleId,
      category: finding.category,
      severity: finding.severity,
      detectorType: finding.detectorType,
      maskedMatch: maskedMatch.slice(0, 200),
      confidenceScore: finding.confidenceScore,
      location: finding.location,
    };
  });

  const maskedText = maskTextContent(text, sanitizedFindings);
  const { riskScore, riskLevel, verdict, breakdown } = calculateRiskScore(
    sanitizedFindings,
    { autoRedact, policy },
  );

  const processingTimeMs = Math.max(1, Math.round(performance.now() - startedAt));

  return {
    contentHash: sha256(text),
    contentLength: text.length,
    findings: sanitizedFindings,
    riskScore,
    riskLevel,
    verdict,
    breakdown,
    maskedText,
    processingTimeMs,
  };
}
