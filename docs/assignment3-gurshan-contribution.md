# CP340 Assignment 3 — Gurshan Sidhar's contribution

## Purpose and connection to social commerce

Product sharing gives visitors a small, practical way to recommend Moss & Mind products to friends. Each catalogue card, including cards in the homepage preview, now has a **Share product** action. It copies a public link for the visitor to paste into a conversation or social post. It does not open the device's share sheet or contact suggestions.

This demonstrates social commerce through customer-led product discovery and word of mouth. It does not provide direct social posting, native Instagram or TikTok checkout, social account integrations, or AI functionality. AI-assisted shopping remains a researched future integration for this assignment.

## Files created or modified

| File                                                    | Change                                                                          |
| ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/features/catalog/components/ProductCollection.tsx` | Imports and renders the sharing control after each card's existing cart button. |
| `src/features/catalog/components/ShareProduct.tsx`      | New isolated sharing control, feedback, and manual-copy fallback.               |
| `src/features/catalog/components/share-product.css`     | New scoped styles using existing colours, typography, and spacing.              |
| `docs/assignment3-gurshan-contribution.md`              | Contribution record, validation evidence, and presentation instructions.        |

No dependencies were added. Cart, checkout, reviews, recommendations, analytics, security controls, and sustainability content were not modified.

## Share and copy workflow

1. Select **Share product** on a card, for example Daily Focus. Its accessible name is **Share Daily Focus**.
2. Call `navigator.clipboard.writeText` directly from the button activation to copy the public catalogue URL.
3. Successful copying displays **Link copied** in a sage-green confirmation pill with a brief entrance animation and a drawing checkmark. The animation replays after each successful copy and is disabled when reduced motion is requested. The status live region announces the confirmation.
4. If clipboard access is missing or denied, display a failure message and a labeled, read-only link field. Focusing the field selects its text for manual copying with the keyboard or device controls.

The control prevents concurrent sharing attempts, keeps keyboard focus on the button while pending, and provides a visible focus outline and a minimum 44px button height. Feedback uses a persistent `role="status"` live region with atomic announcements. New styles apply only to the sharing control.

### Link choice

The router defines `/collection`; products themselves open in `ProductDetails`, a dialog with no product-specific route. All sharing therefore uses **https://mossandmind.vercel.app/collection**, with no invented path, fragment, or query parameter. The URL stays public when the feature is demonstrated locally or on a preview deployment. Copying copies only the URL, so visitors should add the product name to their message if needed. Recipients land on the whole collection and can select the product themselves.

## Validation results — November 29, 2026

| Check                                           | Result                                                                                                                                                                                                           |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                             | Passed.                                                                                                                                                                                                          |
| `npm run lint`                                  | Passed.                                                                                                                                                                                                          |
| `npm run build`                                 | Passed. Vite reports a large About-page chunk; that module is outside this contribution.                                                                                                                         |
| `npm test`                                      | Passed: all 11 existing tests, including cart and checkout tests. Local HTTP test servers required execution outside the restricted network sandbox.                                                             |
| `npm run format:check`                          | Passed.                                                                                                                                                                                                          |
| `git diff --check`                              | Passed.                                                                                                                                                                                                          |
| Temporary Node harness with mocked browser APIs | Passed after simplification: copy success without calling native sharing, denied/missing clipboard, retry, concurrent clicks, and accessible markup. These are code-level checks, not browser interaction tests. |

The local dependencies initially lacked packages introduced by the preceding repository pull. Running `npm ci` restored the existing lockfile dependencies; no package manifest or lockfile changes were needed.

### Manual verification results and remaining checks

| Item                        | Result / procedure                                                                                                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public link accessibility   | Verified by HTTP request: `/collection` returned HTTP 200 at the same HTTPS URL without a login redirect. Router and Vercel rewrite configuration also confirm the existing route. Browser rendering of that public page was not verified in this session. |
| Working share/copy controls | API paths passed the mocked checks above. A real browser click and clipboard paste remain pending.                                                                                                                                                         |
| Product navigation          | Source review confirms product-art and product-title buttons still open the existing dialog. No routing changes were made. Browser smoke test pending.                                                                                                     |
| Mobile layout               | Control uses normal document flow and existing responsive card widths. Visual verification at 390px and 768px remains pending.                                                                                                                             |
| Keyboard and screen reader  | Native button semantics, product-specific label, live status, labeled fallback input, and focus styles were inspected and markup checked. Actual Tab/Enter/Space and screen-reader announcements remain pending.                                           |
| Cart and checkout           | Existing automated cart and checkout tests passed; their implementation was not modified. Browser cart and checkout smoke tests remain pending. No live Stripe transaction was performed.                                                                  |

Browser controls were unavailable in this session (the browser access host reported unavailable). Consequently, the pending manual checks must be completed before presenting these as observed browser results.

### Browser checklist before the presentation

1. Run `npm run dev` from the project directory and open the URL printed by Vite, then visit `/collection`.
2. Activate Daily Focus's **Share product** button. Confirm the animated **Link copied** confirmation appears without a share sheet or contact suggestions. Copy again to check the animation replays; enable reduced motion to confirm the same feedback appears without animation. Paste into an address bar without navigating and verify the exact public URL above. Use the displayed copy field if clipboard access is blocked.
3. Open the copied public URL in another tab and confirm the collection renders. Before deployment the destination will show the existing live catalogue, without this new control.
4. Tab to the sharing button, confirm its visible outline, and activate using Enter and Space. With VoiceOver or another screen reader, verify **Share Daily Focus** and the status announcement. If copying is blocked, Tab into the labeled link field and copy its selected value.
5. Check widths of 390px, 768px, and desktop. Confirm buttons, feedback, and fallback field fit without horizontal scrolling. Test copying on a physical mobile device over HTTPS where available.
6. Open a product through its image and title; close it with Escape. Change catalogue filters and follow the home/collection links.
7. Add Daily Focus to the cart, open `/cart`, and confirm the item and expected total. Share another product and confirm the cart remains unchanged. With the project's existing Stripe test configuration, verify **Try test checkout** opens the test checkout, then cancel back. Use test details only.

## Limitations

- Clipboard access can be denied; the selectable field provides a manual fallback without changing permissions or using deprecated clipboard commands.
- Sharing the collection does not open or highlight a particular product. Social previews may show general site information.
- The public domain is intentionally fixed to the supplied production site. Update the constant in `ShareProduct.tsx` if that production domain changes.
- No sharing analytics, authentication, social SDK, new dependency, or AI chatbot was introduced. Deployment status must be verified after publication.

## Exact Appendix E screenshot

After deployment and browser verification, open **https://mossandmind.vercel.app/collection** in a desktop browser. Scroll so Daily Focus's image, name, price, **Add to cart**, and **Share product** button are all visible. Activate **Share product** and capture one screenshot showing the public address bar, the Daily Focus card, and the full success message **Link copied**. Keep unrelated tabs and personal information out of the capture.

Suggested filename: `appendix-e-gurshan-product-sharing.png`.

Suggested caption: **Appendix E — Gurshan Sidhar's social-commerce contribution: Daily Focus's Share product control copies the public Moss & Mind collection link for customer-to-customer recommendations.**

A local screenshot may be used before deployment only if its caption explicitly identifies it as a local implementation preview. No screenshot was captured in this session.

## Deployment instructions (after approval)

1. Review the four files above and complete the pending browser checks locally.
2. After approval to commit and push, create a feature branch, stage only these four files, commit, and push the branch to GitHub. Open a pull request for teammate review.
3. If the GitHub repository's Vercel integration creates a preview deployment, verify the feature there. The shared URL deliberately continues to point to production.
4. After approval to merge and deploy, merge through the team's normal process. If the project deploys automatically from `main`, Vercel will build with `npm run build` and publish `dist`; otherwise use the existing project's deployment workflow. No environment variables are needed for sharing.
5. Confirm the production deployment succeeds, repeat the browser checklist on the public site, and capture Appendix E.

After reviewing the local implementation, the project owner approved committing and pushing these four files directly to `main`. A push may trigger the existing Vercel integration; production deployment status still needs verification.

## 60-second screen recording

Prepare the collection page and Daily Focus card before recording. Do not send a real message or social post during the recording.

| Time   | Action and narration                                                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0–10s  | Show the collection and Daily Focus. Say: “My contribution demonstrates social commerce through product sharing and recommendations between friends.”            |
| 10–25s | Point to **Share product** and activate it. Show the **Link copied** message.                                                                                    |
| 25–40s | Paste into a new tab's address bar and open the public collection. Explain that products use a dialog, so sharing points to the real collection page.            |
| 40–50s | Return to the feature tab and Tab to a share button to show keyboard focus. If time permits, briefly show the narrow mobile layout.                              |
| 50–60s | Say: “This helps visitors recommend products through their own messaging or social apps. AI-assisted shopping is a future integration discussed in my analysis.” |

## Report-ready implementation summary

I implemented an accessible Share product control on Moss & Mind's product cards to support social commerce through peer recommendations. It copies the public collection link directly, displays “Link copied,” and provides a manual-copy fallback if clipboard access is blocked. This contribution supports customer-led discovery; it does not implement direct social posting, native social-platform checkout, or AI-assisted shopping.
