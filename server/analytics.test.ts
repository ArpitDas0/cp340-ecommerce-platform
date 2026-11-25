import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeAnalyticsEvent } from '../src/features/analytics/privacy.ts';

test('analytics removes checkout references, query values, and fragments', () => {
  const event = {
    type: 'pageview' as const,
    url: 'https://mossandmind.vercel.app/checkout/success?session_id=cs_test_private&email=student@example.com#private',
  };
  assert.deepEqual(sanitizeAnalyticsEvent(event), {
    type: 'pageview',
    url: 'https://mossandmind.vercel.app/checkout/success',
  });
  assert.ok(event.url.includes('cs_test_private'), 'the original event must not be mutated');
});

test('analytics preserves public page paths and rejects other origins or invalid URLs', () => {
  assert.deepEqual(
    sanitizeAnalyticsEvent({ type: 'pageview', url: 'https://mossandmind.vercel.app/collection' }),
    { type: 'pageview', url: 'https://mossandmind.vercel.app/collection' },
  );
  for (const url of [
    'http://localhost:5173/',
    'https://preview.vercel.app/',
    'https://mossandmind.vercel.app.other.example/',
    'not a URL',
  ]) {
    assert.equal(sanitizeAnalyticsEvent({ type: 'pageview', url }), null);
  }
});
