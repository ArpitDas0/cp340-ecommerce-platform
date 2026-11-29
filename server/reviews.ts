import { createHash } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { products } from '../src/features/catalog/data/products.ts';
import { reviewLimits } from '../src/features/reviews/types.ts';
import type { Review } from '../src/features/reviews/types.ts';

export type ReviewStore = {
  list: (productId: string) => Review[] | Promise<Review[]>;
  save: (productId: string, review: Review) => void | Promise<void>;
};

type ReviewRequest = IncomingMessage & { body?: unknown };
const maxRequestBytes = 8192;
const submissionId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function upstashReviewStore(environment = process.env): ReviewStore | undefined {
  const url = environment.UPSTASH_REDIS_REST_URL;
  const token = environment.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;

  const command = async (args: (number | string)[]) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await response.json()) as { result?: unknown; error?: string };
    if (!response.ok || data.error) throw new Error('Review storage request failed.');
    return data.result;
  };

  return {
    async list(productId) {
      const rows = await command([
        'ZRANGE',
        `moss-and-mind:reviews:${productId}`,
        0,
        reviewLimits.list - 1,
        'REV',
      ]);
      if (!Array.isArray(rows)) throw new Error('Unexpected review storage response.');
      return rows.map((row: string): Review => JSON.parse(row));
    },
    async save(productId, review) {
      const result = await command([
        'ZADD',
        `moss-and-mind:reviews:${productId}`,
        'NX',
        Date.now(),
        JSON.stringify(review),
      ]);
      if (result !== 0 && result !== 1) throw new Error('Unexpected review storage response.');
    },
  };
}

async function readReview(request: ReviewRequest): Promise<unknown> {
  if (request.body !== undefined) {
    return typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
  }

  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    body += String(chunk);
    if (Buffer.byteLength(body) > maxRequestBytes) {
      request.resume();
      throw new RangeError('Review request is too large.');
    }
  }
  return JSON.parse(body);
}

export async function handleReviews(
  request: ReviewRequest,
  response: ServerResponse,
  store = upstashReviewStore(),
) {
  response.setHeader('Content-Type', 'application/json');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');

  function send(status: number, value: unknown) {
    response.statusCode = status;
    response.end(JSON.stringify(value));
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    return send(405, { error: 'This review request method is not supported.' });
  }

  const productId = new URL(request.url ?? '/', 'http://localhost').searchParams.get('product');
  if (!productId || !products.some(({ id }) => id === productId)) {
    return send(404, { error: 'This product could not be found.' });
  }

  let review: Review | undefined;
  if (request.method === 'POST') {
    if (request.headers['content-type']?.split(';')[0]?.trim() !== 'application/json') {
      return send(415, { error: 'Send the review as JSON.' });
    }
    if (Number(request.headers['content-length']) > maxRequestBytes) {
      return send(413, { error: 'The review request is too large.' });
    }

    let input: unknown;
    try {
      input = await readReview(request);
    } catch (error) {
      return error instanceof RangeError
        ? send(413, { error: 'The review request is too large.' })
        : send(400, { error: 'The review request is invalid.' });
    }

    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return send(400, { error: 'The review request is invalid.' });
    }
    const { id, name, rating, body } = input as Record<string, unknown>;
    const displayName = typeof name === 'string' ? name.trim() : '';
    const text = typeof body === 'string' ? body.trim() : '';

    if (typeof id !== 'string' || !submissionId.test(id)) {
      return send(400, { error: 'The review request is invalid.' });
    }
    if (!displayName || displayName.length > reviewLimits.name) {
      return send(400, { error: `Enter a display name of up to ${reviewLimits.name} characters.` });
    }
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return send(400, { error: 'Choose a rating from 1 to 5 stars.' });
    }
    if (!text || text.length > reviewLimits.body) {
      return send(400, { error: `Write a review of up to ${reviewLimits.body} characters.` });
    }
    const reviewId = createHash('sha256')
      .update(JSON.stringify([id.toLowerCase(), displayName, rating, text]))
      .digest('hex');
    review = { id: reviewId, name: displayName, rating, body: text };
  }

  if (!store) return send(503, { error: 'Reviews are temporarily unavailable.' });

  try {
    if (!review) return send(200, { reviews: await store.list(productId) });
    await store.save(productId, review);
    return send(201, { review });
  } catch {
    return send(503, {
      error: review
        ? 'Your review could not be saved. Please try again.'
        : 'Reviews could not be loaded.',
    });
  }
}
