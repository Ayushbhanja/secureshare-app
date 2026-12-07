export const SEVERITY_WEIGHTS = {
  low: 15,
  medium: 36,
  high: 70,
  critical: 90,
};

export const RULE_WEIGHT_OVERRIDES = {
  PII_EMAIL: 15,
  PII_PHONE: 36,
  FIN_CREDIT_CARD: 70,
  SEC_JWT_TOKEN: 70,
  SEC_PASSWORD_ASSIGNMENT: 90,
  SEC_GENERIC_API_KEY: 90,
  SEC_AWS_ACCESS_KEY: 90,
  SEC_GITHUB_TOKEN: 90,
  SEC_PROVIDER_API_KEY: 90,
  SEC_DB_CONNECTION_URI: 90,
  SEC_PRIVATE_KEY: 90,
};

export const RISK_THRESHOLDS = {
  critical: 80,
  high: 60,
  medium: 30,
  low: 1,
};

export const ALLOWED_FILE_EXTENSIONS = new Set([
  '.txt',
  '.csv',
  '.json',
  '.log',
  '.md',
  '.env',
  '.xml',
  '.yml',
  '.yaml',
  '.sql',
  '.ini',
  '.conf',
  '.js',
  '.ts',
  '.py',
]);

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_TEXT_LENGTH = 200_000; // 200k chars
export const ENTROPY_THRESHOLD = 4.5;
export const ENTROPY_MIN_TOKEN_LENGTH = 24;
