import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import './privacy.css';

export function PrivacyPage() {
  return (
    <>
      <PageHeader
        eyebrow="PRIVACY / COURSE DEMO"
        title={
          <>
            A little clarity about <em>your data.</em>
          </>
        }
        description="How this Moss & Mind demo works, what it collects, and the settings we use. Updated November 29, 2026."
      />
      <div className="privacy-content container">
        <section aria-labelledby="privacy-demo">
          <h2 id="privacy-demo">A student project</h2>
          <p>
            Moss & Mind is a CP340 e-commerce course concept. Products, prices, and packaging are
            fictional. This version has no user accounts or real purchases. Stripe test checkout
            demonstrates payments and an order confirmation without charging real money or shipping
            any products.
          </p>
        </section>
        <section aria-labelledby="privacy-stripe">
          <h2 id="privacy-stripe">Stripe test checkout</h2>
          <p>
            When you choose test checkout, our server sends the selected product names, quantities,
            and CAD prices to Stripe. Stripe hosts the payment form and may collect the test email,
            billing information, and test card details you enter. Use fictional test information and
            Stripe test cards only.
          </p>
          <p>
            Card details go directly to Stripe and are not handled by our application. On return,
            our server checks the checkout status with Stripe and displays only the payment
            reference, products, and total. We do not maintain an order database. Test sessions
            remain in the Stripe sandbox until deleted there. Stripe may use its own cookies and
            collect technical information on its hosted checkout. See{' '}
            <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">
              Stripe's privacy policy
            </a>
            .
          </p>
        </section>
        <section aria-labelledby="privacy-data">
          <h2 id="privacy-data">Cart storage and page choices</h2>
          <p>
            Your cart is saved in this browser's local storage as product IDs and quantities. It
            survives navigation, refreshes, and returning from Stripe. Current product details and
            prices come from our catalog, not from stored cart data. Remove items in the cart or
            clear this site's browser data to delete it. The cart is not automatically cleared after
            a test payment.
          </p>
          <p>
            Product filters, open product details, the navigation menu, and expanded Blog posts use
            temporary page state and reset when you reload. Our application does not write cookies
            or save those choices in local or session storage.
          </p>
          <p>Product visuals and the About page's 3D model are served from this website.</p>
        </section>
        <section aria-labelledby="privacy-support-reviews">
          <h2 id="privacy-support-reviews">Live chat and product reviews</h2>
          <p>
            When enabled, tawk.to provides live chat on Home and Products. It may use cookies or
            browser storage and process messages and information you enter in chat. See{' '}
            <a href="https://www.tawk.to/privacy-policy/" target="_blank" rel="noopener noreferrer">
              tawk.to's privacy policy
            </a>
            .
          </p>
          <p>
            Reviews are optional. Your display name, star rating, and written review are public.
            Published reviews are stored in Upstash Redis on the hosted site so visitors can see
            them on other devices. Use a nickname and keep personal details out of your review.
          </p>
        </section>
        <section aria-labelledby="privacy-analytics">
          <h2 id="privacy-analytics">Website analytics</h2>
          <p>
            We use Vercel Web Analytics on our public website to understand visits, page views,
            popular pages, and referral sources for our CP340 project. Vercel also provides
            aggregated browser, device, and approximate location information. Its analytics uses a
            daily visitor identifier derived from request information, without analytics cookies or
            tracking visitors across different days or websites.
          </p>
          <p>
            We remove query strings and URL fragments from analytics page addresses, including
            Stripe checkout references. We do not send cart contents, payment details, email
            addresses, or custom purchase events to analytics. Local development and preview
            deployment addresses do not collect these analytics. See{' '}
            <a
              href="https://vercel.com/docs/analytics/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Vercel's analytics privacy documentation
            </a>{' '}
            for details.
          </p>
        </section>
        <section aria-labelledby="privacy-host">
          <h2 id="privacy-host">Hosting on Vercel</h2>
          <p>
            Vercel delivers and protects this website. The hosting provider may process technical
            connection information, such as IP addresses and request logs, even though our
            application does not collect account credentials or card details. Checkout references
            are sent to our Vercel-hosted endpoint to verify test payments.
          </p>
          <p>
            See{' '}
            <a
              href="https://vercel.com/legal/privacy-notice"
              target="_blank"
              rel="noopener noreferrer"
            >
              Vercel's privacy notice
            </a>{' '}
            for its data-handling practices. We do not set or promise a custom retention period for
            provider logs.
          </p>
        </section>
        <section aria-labelledby="privacy-settings">
          <h2 id="privacy-settings">Settings for this demo</h2>
          <ul>
            <li>The public website uses HTTPS and remains accessible for course review.</li>
            <li>
              Public pages can appear in search results. Cart, checkout-result, and missing pages
              request no indexing; these crawler directives are not password protection.
            </li>
            <li>
              Our referrer policy does not send the page address when you follow links to other
              websites.
            </li>
            <li>
              Camera, microphone, and location access are disabled through the site's browser
              permissions policy.
            </li>
            <li>
              Deployment source and build logs are configured to require Vercel account access. The
              public website remains accessible for course review.
            </li>
          </ul>
        </section>
        <section aria-labelledby="privacy-updates">
          <h2 id="privacy-updates">As the project grows</h2>
          <p>
            If we add accounts, live payments, or other services in a later version, we will update
            this notice and review the settings before collecting that information.
          </p>
        </section>
        <Link className="text-link" to="/collection">
          Back to products
        </Link>
      </div>
    </>
  );
}
