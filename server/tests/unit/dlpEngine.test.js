import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidLuhn } from '../../src/dlp/validators/luhn.js';
import { runDlpScan } from '../../src/dlp/index.js';
import { extractTextFromFile } from '../../src/dlp/fileExtractor.js';

test('Luhn validator accepts valid cards and rejects invalid/repeated numbers', () => {
  assert.equal(isValidLuhn('4111-1111-1111-1111'), true);
  assert.equal(isValidLuhn('4242 4242 4242 4242'), true);
  assert.equal(isValidLuhn('4111-1111-1111-1112'), false);
  assert.equal(isValidLuhn('0000000000000000'), false);
  assert.equal(isValidLuhn('12345'), false);
});

test('DLP engine returns safe/allowed for clean non-sensitive text', () => {
  const result = runDlpScan({
    text: 'Quarterly sprint planning notes: deploy v2.4 to staging on Friday.',
  });

  assert.equal(result.riskScore, 0);
  assert.equal(result.riskLevel, 'safe');
  assert.equal(result.verdict, 'allowed');
  assert.equal(result.findings.length, 0);
  assert.equal(
    result.maskedText,
    'Quarterly sprint planning notes: deploy v2.4 to staging on Friday.',
  );
});

test('DLP engine detects and masks email (low) and phone number (medium)', () => {
  const emailOnly = runDlpScan({ text: 'Reach out to alice.smith@company.com anytime.' });
  assert.equal(emailOnly.riskLevel, 'low');
  assert.equal(emailOnly.verdict, 'allowed');
  assert.equal(emailOnly.findings[0].ruleId, 'PII_EMAIL');
  assert.match(emailOnly.maskedText, /al\*\*\*@company\.com/);

  const phoneSamples = [
    { input: '9876543210', expectedMask: '******3210' },
    { input: 'Call me at 9876543210.', expectedMask: 'Call me at ******3210.' },
    { input: 'Call me on +91 9876543210 tomorrow.', expectedMask: 'Call me on ******3210 tomorrow.' },
    { input: 'Phone: +91-9876543210', expectedMask: 'Phone: ******3210' },
    { input: 'Backup: (+91) 98765-43210', expectedMask: 'Backup: ******3210' },
    { input: 'US line: (555) 234-5678', expectedMask: 'US line: ******5678' },
    { input: 'Direct: 5551234567', expectedMask: 'Direct: ******4567' },
  ];

  for (const sample of phoneSamples) {
    const res = runDlpScan({ text: sample.input });
    assert.equal(res.riskLevel, 'medium');
    assert.equal(res.verdict, 'redacted');
    assert.equal(res.findings.length, 1);
    assert.equal(res.findings[0].ruleId, 'PII_PHONE');
    assert.equal(res.findings[0].category, 'PII');
    assert.equal(res.maskedText, sample.expectedMask);
  }
});

test('DLP engine validates credit card via Luhn and masks card digits', () => {
  const result = runDlpScan({
    text: 'Customer billing card: 4242-4242-4242-4242 (primary).',
  });

  assert.equal(result.findings.length, 1);
  assert.equal(result.findings[0].ruleId, 'FIN_CREDIT_CARD');
  assert.equal(result.riskLevel, 'high');
  assert.equal(result.verdict, 'blocked');
  assert.ok(!result.maskedText.includes('4242-4242-4242-4242'));
  assert.ok(result.maskedText.includes('****-****-****-4242'));
});

test('DLP engine detects and masks AWS keys, generic API keys, and passwords as critical', () => {
  const secretInput = [
    'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE',
    'API_KEY=live_secret_token_987654321',
    'db_password=SuperSecretPass!99',
  ].join('\n');

  const result = runDlpScan({ text: secretInput });

  assert.equal(result.riskLevel, 'critical');
  assert.equal(result.verdict, 'blocked');
  assert.ok(result.riskScore >= 80);

  const ruleIds = result.findings.map((f) => f.ruleId);
  assert.ok(ruleIds.includes('SEC_AWS_ACCESS_KEY'));
  assert.ok(ruleIds.includes('SEC_GENERIC_API_KEY'));
  assert.ok(ruleIds.includes('SEC_PASSWORD_ASSIGNMENT'));

  // Raw secrets must never appear in maskedText or stored findings
  assert.ok(!result.maskedText.includes('AKIAIOSFODNN7EXAMPLE'));
  assert.ok(!result.maskedText.includes('live_secret_token_987654321'));
  assert.ok(!result.maskedText.includes('SuperSecretPass!99'));
  assert.ok(result.maskedText.includes('db_password=[REDACTED:PASSWORD]'));
});

test('fileExtractor extracts valid text files and rejects disallowed or binary payloads', () => {
  const valid = extractTextFromFile({
    originalname: 'secrets.env',
    mimetype: 'text/plain',
    size: 28,
    buffer: Buffer.from('PORT=5000\nAPI_KEY=123456', 'utf8'),
  });
  assert.equal(valid.fileMetadata.extension, '.env');
  assert.ok(valid.text.includes('PORT=5000'));

  assert.throws(
    () =>
      extractTextFromFile({
        originalname: 'payload.exe',
        mimetype: 'application/octet-stream',
        size: 10,
        buffer: Buffer.from('MZ...', 'utf8'),
      }),
    /Unsupported file extension/,
  );

  assert.throws(
    () =>
      extractTextFromFile({
        originalname: 'fake.txt',
        mimetype: 'text/plain',
        size: 8,
        buffer: Buffer.from([0x48, 0x65, 0x00, 0x6c, 0x6f]),
      }),
    /Binary content detected/,
  );
});
