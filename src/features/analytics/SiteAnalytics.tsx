import { Analytics } from '@vercel/analytics/react';
import { analyticsOrigin, sanitizeAnalyticsEvent } from './privacy';

export function SiteAnalytics() {
  if (!import.meta.env.PROD || window.location.origin !== analyticsOrigin) return null;

  return <Analytics mode="production" debug={false} beforeSend={sanitizeAnalyticsEvent} />;
}
