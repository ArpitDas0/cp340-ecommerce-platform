# Client architecture

Reviewed **November 25, 2026**, for the Assignment 3 analytics integration. Assignment 1 history is in [assignment-1-checklist.md](assignment-1-checklist.md); Assignment 2 requirements are in [assignment-2-checklist.md](assignment-2-checklist.md). Analytics setup and report guidance are in [analytics.md](analytics.md).

## Stack and routes

The project is a **React + Vite + TypeScript client** hosted on Vercel at **https://mossandmind.vercel.app**, with a persisted shopping cart and a Stripe test-checkout function added for Assignment 2. Michael Marsillo confirmed instructor approval for the custom platform on October 1. There is no database or account system. Checkout is connected to the separate course sandbox; see [stripe-checkout.md](stripe-checkout.md). Assignment 3 adds Vercel Web Analytics to the production application shell.

`src/main.tsx` wraps the app in React Router's `BrowserRouter`. `src/app/App.tsx` owns the shared header/footer and route composition:

| Path          | Page                  | Implementation                             |
| ------------- | --------------------- | ------------------------------------------ |
| `/`           | Home                  | `features/home/HomePage.tsx`               |
| `/collection` | Products              | `features/catalog/CollectionPage.tsx`      |
| `/blog`       | Blog                  | `features/blog/BlogPage.tsx`               |
| `/about`      | About / About Me page | Lazy-loaded `features/about/AboutPage.tsx` |
| `/privacy`    | Privacy notice        | `features/privacy/PrivacyPage.tsx`         |
| `/cart`       | Shopping cart         | `features/cart/CartPage.tsx`               |

The public menu names are Home, Products, About, Blog, and Privacy. Products retains the existing `/collection` route. Privacy is at `/privacy`, linked from the header and footer; unknown routes show `app/NotFoundPage.tsx`. The header's Browse products call to action is hidden on Products, including in the mobile menu. The desktop/tablet button keeps its layout space while hidden and is excluded from keyboard navigation and assistive technology, so the header stays aligned between pages. Home's link arrows use SVG icons for consistent rendering across browsers. About loads through `React.lazy` and `Suspense` with a visible loading status. `vercel.json` rewrites page requests to `index.html` so direct visits and refreshes work.

Page navigation uses React Router `Link` and `NavLink`, including current-page indication. Main navigation contains pages rather than Home section shortcuts. `app/RouteEffects.tsx` centralizes page titles/descriptions and scroll reset; Home preserves direct hash-section visits for existing links. The native Back to the top link remains an in-page anchor.

## Boundaries and data

| Area                 | Responsibility                                       | Rule                                                                           |
| -------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| `app/`               | Routes and shared shell                              | Compose feature pages/providers here.                                          |
| `components/layout/` | Header, footer, reusable page heading                | Keep feature content in its feature folder.                                    |
| `components/ui/`     | Shared presentation primitives                       | Avoid importing business feature data.                                         |
| `features/home/`     | Landing sections and previews                        | Reuse catalog components; link the Blog preview to `/blog`.                    |
| `features/catalog/`  | Product contract, data, Collection, filters, dialogs | Keep stable IDs and data separate from rendering.                              |
| `features/blog/`     | Blog page and static posts                           | Keep post content in `data/posts.ts`; expand full posts with native `details`. |
| `features/about/`    | About content and 3D bottle scene                    | Keep Three.js and scene lifecycle inside this feature.                         |
| `features/privacy/`  | Course-demo privacy notice                           | Match the deployed configuration and actual services.                          |
| `lib/`               | Cross-feature helpers                                | Add helpers when there are real consumers.                                     |
| `styles/`            | Global styles and design tokens                      | Reuse CSS properties for colors, type, and spacing.                            |
| `public/`            | Favicon and local bottle model                       | Static files are publicly served; never store secrets here.                    |

Product data lives in `features/catalog/data/products.ts`; its contract is in `features/catalog/types.ts`. `lib/formatCurrency.ts` formats CAD prices. All five products and prices are fictional. `ProductCollection` supports a Home preview and a full Collection variant using the same filters, cards, and `ProductDetails` dialog.

Blog has three static posts, including the introductory purpose post. Home's FieldNote is a separate preview component; its remaining-content link navigates to Blog. Changes to the introduction should keep these two representations consistent. Blog's Read the rest control expands in place and has no arrow.

Menu state, category filters, selected products, and native Blog expansion are transient. Cart product IDs and quantities persist in localStorage. The application does not write cookies.

## Visuals and accessibility

Product cards use CSS packaging illustrations and the shared SVG brand mark. About additionally uses **Three.js** and `GLTFLoader` to load `public/models/moss_mind_daily_focus_bottle.glb` from the same host. The model is approximately 1.3 MB; About's separate JS chunk is approximately 617 kB before gzip in the reviewed build. Vite reports a non-blocking chunk-size warning.

`BottleScene` resizes the canvas, renders scroll-driven rotation, responds to reduced-motion preferences, and cleans up listeners, animation frames, and rendering resources. A CSS product illustration is the fallback when renderer creation or model loading fails. The fallback and reduced-motion behavior were reviewed in code, not forced in the October 2 browser audit.

Native product `dialog` provides modal semantics and Escape behavior; cleanup restores scrolling and focus. The site includes a skip link, labeled navigation, headings, focus styles, and responsive layouts. Browser checks are recorded in [verification.md](verification.md); they do not replace a full accessibility audit.

## Deployment and privacy

Node is constrained to **22.x, minimum 22.12.0**, in `package.json`. Install with `npm ci`, build with `npm run build`, and serve `dist/`. Vercel currently builds `main` successfully using Node 22; its dashboard setting still says 24, producing an informational override warning. Local dev and preview servers are not submission hosting.

Vercel Web Analytics uses the official React SDK on the public production origin only. Its beforeSend callback strips query strings and fragments, including checkout references. It records aggregate traffic statistics without custom purchase events or cart/customer data. Development and preview origins are excluded. The Privacy page explains analytics separately from hosting logs and Stripe checkout. Vercel's [analytics privacy documentation](https://vercel.com/docs/analytics/privacy-policy) and [privacy notice](https://vercel.com/legal/privacy-notice) describe provider data handling.

The shared footer identifies Vercel and links to `features/privacy/PrivacyPage.tsx`. Following the Assignment 2 SEO work, public informational pages use `index, follow`; the cart, checkout result, and missing routes set a `noindex, follow` robots meta tag. The previous site-wide `X-Robots-Tag: noindex, nofollow` header was removed because it overrode the SEO goal. The site keeps `no-referrer` in HTML and a Referrer-Policy header, plus a Permissions-Policy header disabling camera, microphone, and geolocation. Deployment source/build logs remain protected through Vercel project settings; public source is not opted into. Indexing directives do not provide access control. Public evaluator access is verified separately from the project's existing Vercel deployment protection. See [the SEO report](seo-report.md), [Vercel headers configuration](https://vercel.com/docs/project-configuration/vercel-json#headers), and [deployment protection](https://vercel.com/docs/deployment-protection).

The Assignment 1 PDF requires privacy settings but does not explicitly require a separate Privacy page. The group chose `/privacy` to make the data-handling notice easy to find. Hosting-provider logs remain distinct from application tracking; no custom retention period is promised.

## Extending later

Assignment 2 adds test payment checkout and the cart; Assignment 3 requirements have been supplied. The payment boundary is `api/checkout.ts` -> `server/checkout.ts`. The server validates IDs/quantities and resolves prices from the catalog, creates Stripe-hosted sessions, and verifies paid test sessions before returning confirmation data. The UI lives in `features/checkout/`, with `/checkout/success` and `/checkout/cancel` routes. `npm run dev` serves the handler locally; Vercel serves it as a Node function. Secrets are server-only environment values. The cart passes multiple items through the same checkout API.

The privacy page/footer now disclose Stripe-hosted test payments. There are no real charges or shipments, no application card handling, and no order database. Signed webhooks and durable fulfillment are future production requirements, not implemented by this demonstration. Earlier Assignment 1 verification entries describe the earlier static-only version.

Add further infrastructure when requirements are known:

- **API/backend/database:** introduce a server package or service when needed. Keep catalog fetching/mapping in its feature and shared HTTP helpers in `lib/api/`. Database credentials, migrations, authoritative prices, and validation belong on the server.
- **Authentication:** put account UI in an `auth` feature and session setup in `app/`. Server-side authorization must protect operations; a client route guard alone is insufficient.
- **Cart/orders:** add dedicated features and shared types when required; the server must validate prices, inventory, and permissions.
- **Environment:** `.env.example` documents a possible future public API base URL. `VITE_` values are bundled into client code and must not contain private credentials.
- **Verification:** run `npm run check` and `npm run build` before integration. Add focused tests when real business logic, API adapters, or authentication arrive.

## Collaboration

Push focused feature branches and coordinate integration with the group. There is no required PR template or shared VS Code configuration. Keep the lockfile committed, coordinate shared contracts/layout/tokens, and update these docs when routes, dependencies, hosting behavior, or data handling change.
