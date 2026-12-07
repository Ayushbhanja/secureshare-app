const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Work email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

export function validateFullName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 2) return 'Full name must be at least 2 characters.';
  if (trimmed.length > 80) return 'Full name must be under 80 characters.';
  return '';
}

export function getPasswordChecks(password = '') {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function getPasswordStrength(password = '') {
  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;

  if (!password) return { score: 0, label: 'None', color: 'bg-slate-200' };
  if (score <= 2) return { score, label: 'Weak', color: 'bg-rose-500' };
  if (score <= 4) return { score, label: 'Fair', color: 'bg-amber-500' };
  return { score, label: 'Strong', color: 'bg-teal-600' };
}

export function validateLoginPassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function validateStrongPassword(password) {
  if (!password) return 'Password is required.';
  const checks = getPasswordChecks(password);
  if (!checks.minLength) return 'Password must be at least 8 characters.';
  if (!checks.hasUpper || !checks.hasLower) {
    return 'Password must include both uppercase and lowercase letters.';
  }
  if (!checks.hasNumber) return 'Password must include at least one number.';
  if (!checks.hasSpecial) return 'Password must include at least one special character.';
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
}
