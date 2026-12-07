import { isValidLuhn } from '../validators/luhn.js';

const REGEX_RULES = [
  {
    ruleId: 'SEC_PRIVATE_KEY',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 100,
    pattern:
      /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----[\s\S]*?(?:-----END (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----|$)/g,
  },
  {
    ruleId: 'SEC_AWS_ACCESS_KEY',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 99,
    pattern: /\b(?:AKIA|ASIA|AROA|AIDA)[0-9A-Z]{16}\b/g,
  },
  {
    ruleId: 'SEC_GITHUB_TOKEN',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 99,
    pattern: /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g,
  },
  {
    ruleId: 'SEC_PROVIDER_API_KEY',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 98,
    pattern: /\b(?:sk-[A-Za-z0-9]{20,}|sk_live_[A-Za-z0-9]{16,}|rk_live_[A-Za-z0-9]{16,}|AIza[0-9A-Za-z\-_]{35})\b/g,
  },
  {
    ruleId: 'SEC_DB_CONNECTION_URI',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 97,
    pattern:
      /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis):\/\/[^\s'"`<>:]+:[^\s'"`<>@]+@[^\s'"`<>]+/gi,
  },
  {
    ruleId: 'SEC_PASSWORD_ASSIGNMENT',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 94,
    pattern:
      /\b(?:password|passwd|pwd|db_password|db_pass|admin_pass|user_pass)\b\s*[:=]\s*(['"]?)([^\s'"`,;]{6,})\1/gi,
    captureGroup: 2,
  },
  {
    ruleId: 'SEC_GENERIC_API_KEY',
    category: 'CREDENTIALS',
    severity: 'critical',
    confidenceScore: 92,
    pattern:
      /\b(?:api[_-]?key|apikey|secret[_-]?key|access[_-]?token|auth[_-]?token|client[_-]?secret|bearer_token)\b\s*[:=]\s*(['"]?)([A-Za-z0-9_\-\.]{12,})\1/gi,
    captureGroup: 2,
  },
  {
    ruleId: 'SEC_JWT_TOKEN',
    category: 'CREDENTIALS',
    severity: 'high',
    confidenceScore: 95,
    pattern: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  },
  {
    ruleId: 'FIN_CREDIT_CARD',
    category: 'FINANCIAL',
    severity: 'high',
    confidenceScore: 98,
    pattern: /(?<!\d)(?:\d{4}[ -]?){3}\d{1,7}(?!\d)|\b\d{13,19}\b/g,
    validator: (value) => isValidLuhn(value),
  },
  {
    ruleId: 'PII_EMAIL',
    category: 'PII',
    severity: 'low',
    confidenceScore: 95,
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  },
  {
    ruleId: 'PII_PHONE',
    category: 'PII',
    severity: 'medium',
    confidenceScore: 88,
    pattern:
      /(?<![\w.])(?:\+\d{1,3}[\s.-]?|\(\+\d{1,3}\)[\s.-]?)?(?:\(\d{3}\)[\s.-]?\d{3}[\s.-]?\d{4}|\d{5}[\s.-]?\d{5}|\d{3}[\s.-]\d{3}[\s.-]\d{4}|\d{10})(?![\w]|\.\d)/g,
    validator: (value) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) return false;
      // Reject trivial repeated digits (e.g., 0000000000)
      if (/^(\d)\1+$/.test(digits)) return false;
      // Avoid misclassifying valid payment cards or ISO dates as phone numbers
      if (isValidLuhn(digits)) return false;
      if (/^\d{4}[-.]\d{2}[-.]\d{2}$/.test(value.trim())) return false;
      return true;
    },
  },
];

function computeLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') {
      starts.push(i + 1);
    }
  }
  return starts;
}

export function getLineNumber(lineStarts, offset) {
  let low = 0;
  let high = lineStarts.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (lineStarts[mid] <= offset) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return high + 1;
}

export function detectWithRegex(text) {
  const lineStarts = computeLineStarts(text);
  const rawMatches = [];

  for (const rule of REGEX_RULES) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match;

    while ((match = regex.exec(text)) !== null) {
      let matchedText = match[0];
      let startOffset = match.index;

      if (rule.captureGroup && match[rule.captureGroup]) {
        const captured = match[rule.captureGroup];
        const innerOffset = match[0].lastIndexOf(captured);
        if (innerOffset !== -1) {
          matchedText = captured;
          startOffset = match.index + innerOffset;
        }
      }

      if (!matchedText || (rule.validator && !rule.validator(matchedText))) {
        if (match[0].length === 0) regex.lastIndex += 1;
        continue;
      }

      const endOffset = startOffset + matchedText.length;

      rawMatches.push({
        ruleId: rule.ruleId,
        category: rule.category,
        severity: rule.severity,
        detectorType: 'regex',
        rawValue: matchedText,
        confidenceScore: rule.confidenceScore,
        location: {
          line: getLineNumber(lineStarts, startOffset),
          startOffset,
          endOffset,
        },
      });

      if (match[0].length === 0) {
        regex.lastIndex += 1;
      }
    }
  }

  return rawMatches;
}
