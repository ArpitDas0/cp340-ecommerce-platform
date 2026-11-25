# Assignment 3 analytics

Michael Marsillo's analytics integration uses Vercel Web Analytics on the existing Hobby project. Enabled November 25, 2026, to collect observations before the November 27 submission. This is platform analytics, not Google Analytics 4. No paid upgrade or custom events are required.

## Implementation

- `src/features/analytics/SiteAnalytics.tsx` mounts the official `@vercel/analytics/react` component once in the shared application shell.
- Tracking runs only in production builds on `https://mossandmind.vercel.app`. Development, localhost, and preview deployment origins are excluded.
- The SDK records initial page loads and client-side navigation. Do not add another manual route tracker, which could double-count views.
- `privacy.ts` removes every query string and URL fragment before sending a page address. Stripe `session_id` values must never appear in analytics.
- No cart contents, customer details, card information, or custom purchase events are sent. A checkout confirmation page view is not proof of a successful payment and must not be reported as a purchase conversion.
- Privacy and footer copy describe the enabled service. The existing no-referrer policy remains in place; inbound referral information can also be limited by the visitor's browser or source website.

## Dashboard and Friday evidence

Open [the project's Analytics dashboard](https://vercel.com/michaels-projects-890ee310/mossandmind/analytics). Use Production and a date range beginning November 25. Dashboard access requires the project owner's Vercel login; the website stays public.

Capture a dashboard screenshot showing the project, reporting period, and collected metrics, plus a page breakdown if needed. Put detailed screenshots and captions in the report appendix. Capture updated results on Friday rather than assuming the initial setup checks represent customer traffic.

Choose at least two recorded metrics and explain their business value:

| Metric                   | Interpretation for Moss & Mind                                                                                      | Limitation                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitors                 | Approximate audience reached during the selected period; helps assess whether promotion brings people to the store. | Vercel's visitor identifier resets daily. Multi-day counts are not a count of identifiable people.                                                                  |
| Page views and top pages | Show which pages receive attention, such as Products versus Blog, and where to improve navigation or content.       | Repeat visits count again. Views do not prove purchase intent.                                                                                                      |
| Bounce rate              | Describes single-page sessions; can help evaluate whether visitors continue to other pages.                         | A single-page visit may still be useful. A small, team-tested sample is not representative customer research.                                                       |
| Referrers                | Indicate which source websites send visits, helping compare promotion channels.                                     | Direct or missing sources can reflect privacy restrictions. Query parameters are deliberately stripped; this implementation does not provide UTM campaign analysis. |

Use actual numbers from the dashboard, with the date range, definition, business implication, and sample limitation. Do not invent traffic or use automated/fabricated events to inflate the report. Initial verification visits are team/test traffic.

## Verification

- Run `npm run check`, `npm test`, and `npm run build`.
- Verify the deployed analytics script loads and real browser visits appear in the dashboard.
- Follow a normal Home -> Products -> Cart -> Blog navigation path and confirm distinct page paths are recorded.
- Check that query strings and fragments are removed using the privacy tests; confirm no checkout session reference is transmitted.
- Recheck the deployed Privacy page after deployment.

## Scope and remaining submission work

This integration starts collection. Michael still needs to review the collected data, write the final two-metric interpretation, capture final screenshots, update actual hours in the Assignment Blog, and speak in the group's video. It does not complete other members' Assignment 3 sections.

OpenAI Codex assisted with implementation, tests, troubleshooting, and initial documentation. Review the work and acknowledge AI assistance in the submitted report as required by the assignment.

## Sources

- [Vercel Web Analytics quickstart](https://vercel.com/docs/analytics/quickstart)
- [Metric definitions](https://vercel.com/docs/analytics)
- [Privacy and data collection](https://vercel.com/docs/analytics/privacy-policy)
- [SDK beforeSend configuration](https://vercel.com/docs/analytics/package)
- [Hobby usage limits and pricing](https://vercel.com/docs/analytics/limits-and-pricing)
