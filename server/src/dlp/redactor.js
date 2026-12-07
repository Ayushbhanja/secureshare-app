/**
 * Generates a safe, non-sensitive display mask for a single detected match.
 * Raw sensitive values are never stored in the database.
 */
export function maskSensitiveValue(rawValue, ruleId, category) {
  const value = String(rawValue || '');

  if (ruleId === 'PII_EMAIL') {
    const atIndex = value.indexOf('@');
    if (atIndex > 0) {
      const local = value.slice(0, atIndex);
      const domain = value.slice(atIndex);
      const visiblePrefix = local.slice(0, Math.min(2, local.length));
      return `${visiblePrefix}***${domain}`;
    }
  }

  if (ruleId === 'PII_PHONE') {
    const digits = value.replace(/\D/g, '');
    const last4 = digits.slice(-4);
    return `******${last4}`;
  }

  if (ruleId === 'FIN_CREDIT_CARD') {
    const digits = value.replace(/\D/g, '');
    const last4 = digits.slice(-4);
    return `****-****-****-${last4}`;
  }

  if (ruleId === 'SEC_PASSWORD_ASSIGNMENT') {
    return '[REDACTED:PASSWORD]';
  }

  if (category === 'CREDENTIALS' || category === 'HIGH_ENTROPY') {
    return `[REDACTED:${category}]`;
  }

  return `[REDACTED:${category}]`;
}

/**
 * Replaces all non-overlapping sensitive spans in the source text with masked placeholders.
 */
export function maskTextContent(text, findings) {
  if (!findings || findings.length === 0) {
    return text;
  }

  const sortedAsc = [...findings].sort(
    (a, b) => a.location.startOffset - b.location.startOffset,
  );

  let cursor = 0;
  const chunks = [];

  for (const finding of sortedAsc) {
    const { startOffset, endOffset } = finding.location;
    if (startOffset < cursor) continue;

    chunks.push(text.slice(cursor, startOffset));
    chunks.push(finding.maskedMatch);
    cursor = endOffset;
  }

  chunks.push(text.slice(cursor));
  return chunks.join('');
}
