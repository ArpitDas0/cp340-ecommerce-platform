import type { IncomingMessage } from 'node:http';

export type JsonRequest = IncomingMessage & { body?: unknown };
export const maxJsonBytes = 8192;

export class RequestSecurityError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// A browser-origin check is defense in depth, not authentication or bot protection.
// Clients without Origin/Fetch Metadata remain compatible with the public demo API.
export function assertSameOriginWrite(request: IncomingMessage, expectedOrigin: string) {
  const site = request.headers['sec-fetch-site'];
  if (
    (request.headers.origin && request.headers.origin !== expectedOrigin) ||
    site === 'cross-site' ||
    site === 'same-site'
  ) {
    throw new RequestSecurityError(403, 'Send this request from the Moss & Mind website.');
  }
}

function assertSize(bytes: number) {
  if (bytes > maxJsonBytes) {
    throw new RequestSecurityError(413, 'The JSON request is too large.');
  }
}

export async function readJsonBody(request: JsonRequest): Promise<unknown> {
  if (request.headers['content-type']?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    throw new RequestSecurityError(415, 'Send this request as JSON.');
  }
  assertSize(Number(request.headers['content-length'] ?? 0));

  // Vercel may have parsed the body already. Enforce the same bound on that path,
  // rather than relying only on Content-Length or the local streaming code.
  if (request.body !== undefined) {
    const encoded = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
    if (encoded === undefined) throw new SyntaxError('Invalid JSON body.');
    assertSize(Buffer.byteLength(encoded));
    return typeof request.body === 'string' ? JSON.parse(encoded) : request.body;
  }

  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    body += String(chunk);
    if (Buffer.byteLength(body) > maxJsonBytes) {
      // Drain without destroying the socket, so the client receives the 413.
      request.resume();
      assertSize(Buffer.byteLength(body));
    }
  }
  return JSON.parse(body);
}
