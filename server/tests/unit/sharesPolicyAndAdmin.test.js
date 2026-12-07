import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { PassThrough } from 'node:stream';
import http from 'node:http';
import app from '../../src/app.js';
import { ShareLink } from '../../src/models/ShareLink.model.js';
import { DlpPolicy } from '../../src/models/DlpPolicy.model.js';
import { computeShareStatus } from '../../src/services/share.service.js';
import { runDlpScan } from '../../src/dlp/index.js';
import { createShareSchema, shareTokenParamSchema } from '../../src/validators/share.validator.js';
import { updatePolicySchema, updateProfileSchema } from '../../src/validators/settings.validator.js';
import { resolveEventSchema } from '../../src/validators/admin.validator.js';

function invokeApp({ method = 'GET', url = '/', headers = {} }) {
  return new Promise((resolve) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
    );

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        body: Buffer.concat(chunks).toString('utf8'),
      });
      return res;
    };

    app(req, res);
  });
}

test('ShareLink model validates fields and computeShareStatus handles lifecycle states', () => {
  const now = new Date('2026-06-01T12:00:00Z');
  const future = new Date('2026-06-02T12:00:00Z');
  const past = new Date('2026-05-31T12:00:00Z');

  const link = new ShareLink({
    userId: new mongoose.Types.ObjectId(),
    scanId: new mongoose.Types.ObjectId(),
    token: 'abc1234567890_defghijklm',
    expiresAt: future,
    maxViews: 3,
    viewCount: 1,
  });

  assert.equal(link.validateSync(), undefined);
  assert.equal(computeShareStatus(link, now), 'active');

  assert.equal(computeShareStatus({ ...link.toObject(), isRevoked: true }, now), 'revoked');
  assert.equal(computeShareStatus({ ...link.toObject(), expiresAt: past }, now), 'expired');
  assert.equal(computeShareStatus({ ...link.toObject(), viewCount: 3 }, now), 'exhausted');
});

test('DlpPolicy model validates defaults and runDlpScan respects custom policy thresholds', () => {
  const policy = new DlpPolicy();
  assert.equal(policy.validateSync(), undefined);
  assert.equal(policy.blockThreshold, 60);
  assert.equal(policy.redactThreshold, 30);

  // An email alone has low weight (~14-15). With a strict custom blockThreshold of 10, it blocks.
  const strictResult = runDlpScan({
    text: 'Reach out to security@example.com for details.',
    autoRedact: true,
    policy: {
      blockThreshold: 10,
      redactThreshold: 5,
      enabledDetectors: { regex: true, entropy: true, luhn: true },
    },
  });
  assert.equal(strictResult.verdict, 'blocked');

  // With regex disabled, email is not flagged.
  const disabledRegexResult = runDlpScan({
    text: 'Reach out to security@example.com for details.',
    autoRedact: true,
    policy: {
      blockThreshold: 60,
      redactThreshold: 30,
      enabledDetectors: { regex: false, entropy: true, luhn: true },
    },
  });
  assert.equal(disabledRegexResult.findings.length, 0);
  assert.equal(disabledRegexResult.verdict, 'allowed');
});

test('Share, settings, and admin validators enforce input bounds', () => {
  const validShare = createShareSchema.safeParse({
    scanId: new mongoose.Types.ObjectId().toString(),
    expiresInHours: 48,
    maxViews: 5,
  });
  assert.equal(validShare.success, true);

  const invalidToken = shareTokenParamSchema.safeParse({ token: 'bad!' });
  assert.equal(invalidToken.success, false);

  const validProfile = updateProfileSchema.safeParse({
    fullName: 'Ayush Sharma',
    department: 'AppSec',
  });
  assert.equal(validProfile.success, true);

  const invalidPolicy = updatePolicySchema.safeParse({ blockThreshold: 150 });
  assert.equal(invalidPolicy.success, false);

  const validEvent = resolveEventSchema.safeParse({
    resolutionStatus: 'resolved',
    resolutionNotes: 'Rotated leaked key',
  });
  assert.equal(validEvent.success, true);
});

test('Protected share, settings, and admin endpoints require auth; public share validates token', async () => {
  const sharesRes = await invokeApp({ method: 'GET', url: '/api/v1/shares' });
  assert.equal(sharesRes.status, 401);

  const settingsRes = await invokeApp({ method: 'GET', url: '/api/v1/settings/policy' });
  assert.equal(settingsRes.status, 401);

  const adminUsersRes = await invokeApp({ method: 'GET', url: '/api/v1/admin/users' });
  assert.equal(adminUsersRes.status, 401);

  const badPublicShare = await invokeApp({
    method: 'GET',
    url: '/api/v1/shares/public/short',
  });
  assert.equal(badPublicShare.status, 400);
});
