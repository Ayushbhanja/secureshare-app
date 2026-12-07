import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { User } from '../../src/models/User.model.js';
import { Scan } from '../../src/models/Scan.model.js';
import { SecurityEvent } from '../../src/models/SecurityEvent.model.js';
import {
  sha256,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../src/utils/crypto.js';
import { authorize } from '../../src/middleware/role.middleware.js';
import { validate } from '../../src/middleware/validate.middleware.js';
import { registerSchema } from '../../src/validators/auth.validator.js';

test('User model validates required fields and strips passwordHash in JSON', () => {
  const user = new User({
    fullName: 'Ayush Sharma',
    email: 'AYUSH@Example.com',
    passwordHash: '$2a$12$examplehashedpasswordvalue000000000000000000000',
  });

  const validationError = user.validateSync();
  assert.equal(validationError, undefined);
  assert.equal(user.email, 'ayush@example.com');
  assert.equal(user.role, 'user');
  assert.equal(user.status, 'active');

  const json = user.toJSON();
  assert.equal(json.passwordHash, undefined);
  assert.equal(json.__v, undefined);
});

test('Scan model validates SHA-256 contentHash and findings schema', () => {
  const validScan = new Scan({
    userId: new mongoose.Types.ObjectId(),
    sourceType: 'text',
    contentHash: sha256('sensitive test payload'),
    contentLength: 22,
    findings: [
      {
        ruleId: 'SEC_AWS_KEY',
        category: 'CREDENTIALS',
        severity: 'critical',
        detectorType: 'regex',
        maskedMatch: 'AKIA************MPLE',
        confidenceScore: 98,
        location: { line: 1, startOffset: 0, endOffset: 20 },
      },
    ],
    riskScore: 90,
    riskLevel: 'critical',
    verdict: 'blocked',
    processingTimeMs: 4,
  });

  assert.equal(validScan.validateSync(), undefined);

  const invalidHashScan = new Scan({
    userId: new mongoose.Types.ObjectId(),
    sourceType: 'text',
    contentHash: 'not-a-sha256-hash',
    contentLength: 10,
    riskScore: 0,
    riskLevel: 'safe',
    verdict: 'allowed',
    processingTimeMs: 1,
  });

  assert.ok(invalidHashScan.validateSync());
});

test('SecurityEvent model validates enums and defaults', () => {
  const event = new SecurityEvent({
    eventType: 'DLP_VIOLATION_BLOCKED',
    severity: 'critical',
    actorEmail: 'user@company.com',
    ipAddress: '127.0.0.1',
    summary: 'Blocked upload containing AWS key',
    metadata: { ruleIds: ['SEC_AWS_KEY'] },
  });

  assert.equal(event.validateSync(), undefined);
  assert.equal(event.resolutionStatus, 'open');
});

test('JWT access and refresh tokens sign and verify expected claims', () => {
  const fakeUser = {
    _id: new mongoose.Types.ObjectId(),
    role: 'admin',
    tokenVersion: 2,
  };

  const access = signAccessToken(fakeUser);
  const refresh = signRefreshToken(fakeUser);

  const decodedAccess = verifyAccessToken(access);
  assert.equal(decodedAccess.sub, String(fakeUser._id));
  assert.equal(decodedAccess.role, 'admin');
  assert.equal(decodedAccess.tokenVersion, 2);
  assert.equal(decodedAccess.type, 'access');

  const decodedRefresh = verifyRefreshToken(refresh);
  assert.equal(decodedRefresh.sub, String(fakeUser._id));
  assert.equal(decodedRefresh.tokenVersion, 2);
  assert.equal(decodedRefresh.type, 'refresh');
});

test('authorize RBAC middleware enforces allowed roles', () => {
  const adminOnly = authorize('admin');

  // Unauthenticated
  let capturedErr = null;
  adminOnly({}, {}, (err) => {
    capturedErr = err;
  });
  assert.equal(capturedErr.statusCode, 401);

  // Wrong role ('user' accessing admin route)
  capturedErr = null;
  adminOnly({ user: { role: 'user' } }, {}, (err) => {
    capturedErr = err;
  });
  assert.equal(capturedErr.statusCode, 403);
  assert.equal(capturedErr.code, 'AUTH_FORBIDDEN');

  // Allowed role ('admin')
  capturedErr = null;
  adminOnly({ user: { role: 'admin' } }, {}, (err) => {
    capturedErr = err;
  });
  assert.equal(capturedErr, undefined);
});

test('validate middleware rejects weak registration passwords', () => {
  const middleware = validate(registerSchema);
  let capturedErr = null;

  middleware(
    {
      body: {
        fullName: 'Ayush Sharma',
        email: 'ayush@company.com',
        password: 'weak',
      },
    },
    {},
    (err) => {
      capturedErr = err;
    },
  );

  assert.equal(capturedErr.statusCode, 400);
  assert.equal(capturedErr.code, 'VALIDATION_ERROR');
  assert.ok(Array.isArray(capturedErr.details));
});
