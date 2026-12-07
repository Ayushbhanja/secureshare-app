import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import http from 'node:http';
import app from '../../src/app.js';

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

test('CORS allows http://localhost:5173 and http://127.0.0.1:5173 preflight requests', async () => {
  for (const origin of ['http://localhost:5173', 'http://127.0.0.1:5173']) {
    const res = await invokeApp({
      method: 'OPTIONS',
      url: '/api/v1/auth/register',
      headers: {
        Origin: origin,
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type, Authorization',
      },
    });

    assert.equal(res.status, 204);
    assert.equal(res.headers['access-control-allow-origin'], origin);
    assert.equal(res.headers['access-control-allow-credentials'], 'true');
  }

  const healthRes = await invokeApp({
    method: 'GET',
    url: '/api/v1/health',
    headers: { Origin: 'http://localhost:5173' },
  });

  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.headers['access-control-allow-origin'], 'http://localhost:5173');
  const body = JSON.parse(healthRes.body);
  assert.equal(body.success, true);
});
