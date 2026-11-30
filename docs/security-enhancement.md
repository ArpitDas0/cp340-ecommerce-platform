# E-Commerce Security Enhancement | Arpit Das

## Status and remaining verification

The production website was checked on November 29, 2026 (Eastern Time). HTTPS,
the HTTP-to-HTTPS redirect, and HSTS were already active. Arpit verified these
existing platform controls; he did not issue or activate a new certificate.

The new code adds browser security headers and hardens the checkout/review APIs.
Committing code to this fork is separate from deploying the group website. The
baseline in `security-evidence/production-before.json` intentionally records the
new headers as absent. It is not proof that the changes are live.

Before the final submission:

1. Merge this work into the repository connected to the group's Vercel project.
2. Wait for a successful production deployment.
3. Run `npm run security:verify` and retain its output. It must exit successfully.
4. Capture the production response headers and certificate information for Appendix C.
5. Obtain the instructor's written approval if custom browser/API controls are used
   instead of a second item in the assignment's enumerated list. No such approval
   has been supplied or verified. These controls must not be called MFA, login
   attempt limits, or a configured Vercel firewall.

## Report text to paste now

### Control 1: HTTPS/TLS and HSTS

Moss & Mind uses Vercel-managed HTTPS/TLS to encrypt traffic between the browser
and the website. Verification on November 29, 2026 confirmed that the HTTP address
returns a 308 redirect to HTTPS and that HTTPS responses include
`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. These
existing hosting controls reduce interception and tampering in transit, while
HSTS instructs browsers to use HTTPS on subsequent visits. The configuration is
managed by Vercel; proof is recorded in the production verification output and
should be accompanied by a browser certificate/header screenshot in Appendix C1.

### Control 2: Anti-clickjacking and browser security headers

I added an independent browser protection in `vercel.json`, applied to every
route: `X-Frame-Options: DENY` and a Content Security Policy containing
`frame-ancestors 'none'`. These settings prevent another website from embedding
the storefront in a frame, reducing clickjacking risk. The policy also blocks
plugin objects and restricts base URLs and form destinations;
`X-Content-Type-Options: nosniff` prevents MIME-type guessing. Automated tests
verify the configuration. The code is implemented, but production activation
must be confirmed after deployment; Appendix C2 should show the configuration
and the matching live response headers.

### Platform restrictions and limits

This project uses React, TypeScript, Vite, and Vercel, so WordPress security plugins
are not compatible with its architecture. It instead uses hosting security and
custom application controls. I also hardened the review and checkout APIs with
browser-origin checks and an 8 KB JSON-body limit, including Vercel's already-parsed
body path. These checks do not authenticate users or stop all bots. There is no
customer login system, and customer MFA, login-attempt limits, and a configured
Vercel firewall have not been verified. The proposed second control is a custom
alternative and requires instructor approval if a listed control is mandatory.

## After successful production verification

In Control 2, replace its last two sentences with the following only after the
live checks pass and Appendix C2 has been captured:

> Automated tests verified the configuration, and a production response-header
> check confirmed that the settings were active. Appendix C2 shows the repository
> configuration and the matching live headers, with the verification date.

## Appendix C screenshots

| Evidence | Show on screen                                                                                                            | Caption                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| C1       | Production site URL, browser connection/certificate information, and `Strict-Transport-Security` in the document response | Vercel-managed HTTPS/TLS and HSTS verified on November 29, 2026. HTTP redirects to HTTPS, reducing interception and tampering in transit. |
| C2a      | `vercel.json` in this repository, including the all-route match, CSP, `X-Frame-Options: DENY`, and `nosniff`              | Security-header configuration implemented in source. This screenshot proves the configuration, not production deployment.                 |
| C2b      | After deployment: DevTools Network, select the page document, open Response Headers                                       | Production security headers verified on the actual capture date. Framing is denied to reduce clickjacking.                                |

Never include environment-variable values, access tokens, Stripe keys, checkout
session IDs, or customer details in evidence.

## Approximately one-minute video script

**0–15 seconds: Open the live website and its connection information.**

"My part was e-commerce security. Our first control is HTTPS, provided by Vercel.
The HTTP address redirects to HTTPS, and HSTS tells browsers to keep using an
encrypted connection. This reduces the risk of someone intercepting or changing
traffic between the customer and our website."

**15–35 seconds: Share `vercel.json` in GitHub. Point to `source`, the CSP, and `DENY`.**

"For the second control, I added security headers here in vercel.json, covering
every route. X-Frame-Options DENY and frame-ancestors none stop another website
from embedding our store and disguising clicks. There are also restrictions on
plugin objects, form destinations, and MIME-type guessing."

**35–50 seconds: Open `server/request-security.ts`, then show the test result.**

"I also added shared request checks for checkout and reviews. Foreign browser
origins are rejected, and JSON requests are limited to eight kilobytes, including
requests Vercel has already parsed. The tests check these cases."

**50–60 seconds: Show live response headers if deployed; otherwise explain the status.**

"Because this is a custom React site, WordPress security plugins do not apply.
We have not claimed customer two-factor authentication or a configured firewall."

If deployment is still pending, explicitly add: "These changes are in source;
production verification is still pending." If instructor approval is still
pending, do not present the custom alternative as already approved.

## Implementation and validation

| Location                          | Change                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `vercel.json`                     | Adds CSP, anti-framing and MIME-sniffing headers; preserves existing privacy headers and routing.                                          |
| `server/request-security.ts`      | Shared JSON parsing with an 8,192-byte limit on declared, streamed, string and parsed-object bodies; browser-origin/Fetch Metadata checks. |
| `server/checkout.ts`              | Uses shared parsing and rejects cross-origin browser writes before contacting Stripe.                                                      |
| `server/reviews.ts`               | Uses shared parsing and origin checks before saving reviews.                                                                               |
| `vite.config.ts`                  | Passes the configured local origin to the review handler.                                                                                  |
| `server/request-security.test.ts` | Attack-case tests, both API integrations, chunked-body response handling, and header configuration checks.                                 |
| `scripts/verify-security.mjs`     | Read-only checks of redirects and deployed headers; never creates payments or reviews.                                                     |

The CSP deliberately does not impose a script-source allowlist. It therefore
does not claim to block all script injection. This avoids inventing allowances
for the existing chat/analytics integrations. TLS does not secure a compromised
device, and origin checks can be bypassed by non-browser clients. The APIs remain
public and have no new rate limiter or WAF.

The complete test suite passed (17 tests), and the TypeScript/Vite production
build passed on Node 22.23.5. The build reports an existing large About-page
bundle warning. The tests use local services and fixtures; they do not certify
live Stripe, Upstash, chat, or Vercel firewall settings.

## Challenges and collaboration text

"One security challenge was applying request limits consistently in local
development and Vercel. The existing streaming check could be skipped when the
platform supplied an already-parsed body. I introduced shared validation for
both paths and tested oversized and cross-origin requests. I also kept source
configuration separate from deployment proof, since a committed setting is not
evidence that a live response contains it."

"I worked from the current team code so the security changes included the
existing checkout, reviews, chat, and analytics integrations. I used GitHub for
code integration and automated tests to check the security changes. Codex
assisted with implementation, testing, and documentation." Add actual meetings
or peer-testing examples only if they occurred.

## References

- Vercel. (n.d.). _Encryption and TLS_. https://vercel.com/docs/cdn-security/encryption
- Vercel. (n.d.). _Content Security Policy_. https://vercel.com/docs/cdn-security/security-headers
- MDN Web Docs. (n.d.). _X-Frame-Options header_. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options
- MDN Web Docs. (n.d.). _Sec-Fetch-Site header_. https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site
- OpenAI. (n.d.). _Codex_ [AI coding assistant]. https://openai.com/codex/
