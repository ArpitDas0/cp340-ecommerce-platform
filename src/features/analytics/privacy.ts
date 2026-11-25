import type { BeforeSendEvent } from '@vercel/analytics';

export const analyticsOrigin = 'https://mossandmind.vercel.app';

// Checkout references and other query/hash values must stay out of analytics.
export function sanitizeAnalyticsEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  try {
    const url = new URL(event.url);
    if (url.origin !== analyticsOrigin) return null;
    url.search = '';
    url.hash = '';
    return { ...event, url: url.href };
  } catch {
    return null;
  }
}
