/**
 * Validates a candidate payment card number using the Luhn (mod-10) algorithm.
 */
export function isValidLuhn(rawValue) {
  const digits = String(rawValue || '').replace(/[\s-]/g, '');

  if (!/^\d{13,19}$/.test(digits)) {
    return false;
  }

  // Reject trivial repeated-digit sequences like 0000000000000000
  if (/^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}
