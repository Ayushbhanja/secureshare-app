import {
  ENTROPY_MIN_TOKEN_LENGTH,
  ENTROPY_THRESHOLD,
} from '../../config/dlpPolicy.js';
import { getLineNumber } from './regexDetector.js';

/**
 * Calculates Shannon entropy (bits per character) for a candidate string.
 */
export function calculateShannonEntropy(value) {
  if (!value || value.length === 0) return 0;

  const freq = new Map();
  for (const ch of value) {
    freq.set(ch, (freq.get(ch) || 0) + 1);
  }

  let entropy = 0;
  const len = value.length;
  for (const count of freq.values()) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

function overlapsExisting(start, end, existingFindings) {
  return existingFindings.some(
    (f) => start < f.location.endOffset && end > f.location.startOffset,
  );
}

/**
 * Flags high-entropy secret-like tokens not already captured by regex rules.
 */
export function detectHighEntropyTokens(text, existingFindings = [], options = {}) {
  const entropyThreshold = options.entropyThreshold ?? ENTROPY_THRESHOLD;
  const tokenRegex = /[A-Za-z0-9_+/=-]{24,}/g;
  const lineStarts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') lineStarts.push(i + 1);
  }

  const findings = [];
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    const token = match[0];
    const startOffset = match.index;
    const endOffset = startOffset + token.length;

    if (token.length < ENTROPY_MIN_TOKEN_LENGTH) continue;
    if (overlapsExisting(startOffset, endOffset, existingFindings)) continue;

    // Require mixed character classes so plain English camelCase identifiers are skipped
    const hasUpper = /[A-Z]/.test(token);
    const hasLower = /[a-z]/.test(token);
    const hasDigit = /\d/.test(token);
    if (!(hasDigit && (hasUpper || hasLower))) continue;

    const entropy = calculateShannonEntropy(token);
    if (entropy >= entropyThreshold) {
      findings.push({
        ruleId: 'ENTROPY_HIGH_SECRET',
        category: 'HIGH_ENTROPY',
        severity: 'medium',
        detectorType: 'entropy',
        rawValue: token,
        confidenceScore: Math.min(95, Math.round(65 + (entropy - entropyThreshold) * 20)),
        location: {
          line: getLineNumber(lineStarts, startOffset),
          startOffset,
          endOffset,
        },
      });
    }
  }

  return findings;
}
