import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer, request as httpRequest } from 'node:http';
import type { IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Readable } from 'node:stream';
import { test } from 'node:test';
import { handleCheckout } from './checkout.ts';
import { handleReviews } from './reviews.ts';
import {
  assertSameOriginWrite,
  maxJsonBytes,
  readJsonBody,
  RequestSecurityError,
} from './request-security.ts';
import type { JsonRequest } from './request-security.ts';

const origin = 'https://mossandmind.vercel.app';

test('browser writes reject foreign origins and sibling-site Fetch Metadata', () => {
  for (const headers of [
    { origin: 'https://attacker.example' },
    { origin: 'null' },
    { 'sec-fetch-site': 'cross-site' },
    { 'sec-fetch-site': 'same-site' },
    { origin, 'sec-fetch-site': 'cross-site' },
  ]) {
    assert.throws(
      () => assertSameOriginWrite({ headers } as IncomingMessage, origin),
      (error: unknown) => error instanceof RequestSecurityError && error.status === 403,
    );
  }
  for (const headers of [{ origin }, { 'sec-fetch-site': 'same-origin' }, {}]) {
    assert.doesNotThrow(() => assertSameOriginWrite({ headers } as IncomingMessage, origin));
  }
});

function parsedRequest(
  body: unknown,
  headers: Record<string, string> = { 'content-type': 'application/json' },
) {
  return { body, headers } as JsonRequest;
}

test('8 KB limit covers platform-parsed strings, objects, multibyte text and declared lengths', async () => {
  for (const request of [
    parsedRequest('"' + 'a'.repeat(maxJsonBytes) + '"'),
    parsedRequest({ body: 'a'.repeat(maxJsonBytes) }),
    parsedRequest({ body: '🌿'.repeat(2100) }),
    parsedRequest('{}', { 'content-type': 'application/json', 'content-length': '9000' }),
  ]) {
    await assert.rejects(
      readJsonBody(request),
      (error: unknown) => error instanceof RequestSecurityError && error.status === 413,
    );
  }
  assert.deepEqual(await readJsonBody(parsedRequest({ items: [] })), { items: [] });
  assert.deepEqual(await readJsonBody(parsedRequest('{"ok":true}')), { ok: true });
  await assert.rejects(readJsonBody(parsedRequest('{')), SyntaxError);
  await assert.rejects(
    readJsonBody(parsedRequest('{}', { 'content-type': 'text/plain' })),
    (error: unknown) => error instanceof RequestSecurityError && error.status === 415,
  );
});

test('streamed JSON uses byte limits without relying on Content-Length', async () => {
  const stream = Readable.from(['{"message":"', '🌿'.repeat(2100), '"}']);
  const request = Object.assign(stream, { headers: { 'content-type': 'application/json' } });
  await assert.rejects(
    readJsonBody(request as unknown as JsonRequest),
    (error: unknown) => error instanceof RequestSecurityError && error.status === 413,
  );
});

test('both API handlers reject parsed oversized bodies before calling external services', async (t) => {
  const store = {
    list: () => [],
    save: () => assert.fail('Rejected requests must not reach storage.'),
  };
  const server = createServer((incoming, response) => {
    const request = incoming as JsonRequest;
    request.body = { body: 'a'.repeat(9000) };
    if (request.url?.startsWith('/api/checkout')) {
      void handleCheckout(request, response, { APP_URL: origin }, () => {
        throw new Error('Rejected requests must not reach Stripe.');
      });
    } else {
      void handleReviews(request, response, store, { APP_URL: origin });
    }
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise<void>((resolve) => server.close(() => resolve())));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  for (const path of ['/api/checkout', '/api/reviews?product=daily-focus']) {
    const response = await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin },
      body: '{}',
    });
    assert.equal(response.status, 413);
    const crossSite = await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
      body: '{}',
    });
    assert.equal(crossSite.status, 403);
  }
});

test('chunked oversized checkout returns an HTTP 413 instead of resetting the socket', async (t) => {
  const server = createServer((request, response) => {
    void handleCheckout(request, response, { APP_URL: origin });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise<void>((resolve) => server.close(() => resolve())));
  const response = await new Promise<{ status: number; body: string }>((resolve, reject) => {
    const request = httpRequest(
      {
        hostname: '127.0.0.1',
        port: (server.address() as AddressInfo).port,
        path: '/api/checkout',
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' },
      },
      (incoming) => {
        let body = '';
        incoming.setEncoding('utf8');
        incoming.on('data', (chunk: string) => (body += chunk));
        incoming.on('end', () => resolve({ status: incoming.statusCode ?? 0, body }));
        incoming.on('error', reject);
      },
    );
    request.on('error', reject);
    request.write('{"items":"');
    request.write('a'.repeat(9000));
    request.end('"}');
  });
  assert.equal(response.status, 413);
  assert.match(response.body, /too large/);
});

test('deployment configuration blocks framing, objects and base/form hijacking on every route', () => {
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const headers = Object.fromEntries(
    config.headers
      .find((rule: { source: string }) => rule.source === '/(.*)')
      .headers.map(({ key, value }: { key: string; value: string }) => [key.toLowerCase(), value]),
  );
  assert.equal(headers['x-frame-options'], 'DENY');
  assert.equal(headers['x-content-type-options'], 'nosniff');
  for (const directive of [
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    'upgrade-insecure-requests',
  ]) {
    assert.ok(headers['content-security-policy'].split('; ').includes(directive), directive);
  }
  assert.equal(headers['referrer-policy'], 'no-referrer');
  assert.equal(headers['permissions-policy'], 'camera=(), microphone=(), geolocation=()');
});
