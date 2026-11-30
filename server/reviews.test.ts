import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import type { Review } from '../src/features/reviews/types.ts';
import { localReviewStore } from './local-review-store.ts';
import { handleReviews } from './reviews.ts';

test('reviews are validated, saved by product, and can be retried without duplicates', async (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'moss-and-mind-reviews-'));
  let store = localReviewStore(directory);
  const server = createServer((request, response) => void handleReviews(request, response, store));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
    rmSync(directory, { recursive: true, force: true });
  });

  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/reviews?product=`;
  const productUrl = base + 'daily-focus';
  const review = {
    id: randomUUID(),
    name: '  Student  ',
    rating: 5,
    body: '  Lovely sage label.  ',
  };
  const postReview = (body: unknown, url = productUrl) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://mossandmind.vercel.app' },
      body: JSON.stringify(body),
    });

  assert.equal((await postReview({ ...review, rating: 6 })).status, 400);
  assert.equal((await postReview({ ...review, rating: 3.5 })).status, 400);
  assert.equal((await postReview({ ...review, body: '   ' })).status, 400);
  assert.equal((await postReview({ ...review, body: 'a'.repeat(9000) })).status, 413);
  assert.equal((await postReview(review, base + 'unknown')).status, 404);
  assert.equal((await fetch(productUrl, { method: 'DELETE' })).status, 405);
  assert.deepEqual(await (await fetch(productUrl)).json(), { reviews: [] });

  const response = await postReview(review);
  assert.equal(response.status, 201);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const { review: published } = (await response.json()) as { review: Review };
  assert.equal(published.name, 'Student');
  assert.equal(published.body, 'Lovely sage label.');
  assert.equal(published.rating, 5);
  assert.deepEqual(await (await postReview(review)).json(), { review: published });

  store = localReviewStore(directory);
  assert.deepEqual(await (await fetch(productUrl)).json(), { reviews: [published] });
  assert.deepEqual(await (await fetch(base + 'evening-unwind')).json(), { reviews: [] });
});
