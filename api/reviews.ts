import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleReviews } from '../server/reviews.ts';

export default async function reviews(request: IncomingMessage, response: ServerResponse) {
  await handleReviews(request, response);
}
