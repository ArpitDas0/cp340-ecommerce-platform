import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleCheckout } from './server/checkout.ts';
import { localReviewStore } from './server/local-review-store.ts';
import { handleReviews, upstashReviewStore } from './server/reviews.ts';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    {
      name: 'local-storefront-api',
      configureServer(server) {
        const environment = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
        environment.APP_URL ||= 'http://127.0.0.1:5173';
        const reviews = upstashReviewStore(environment) ?? localReviewStore('tmp/reviews');

        server.middlewares.use((request, response, next) => {
          const path = request.url?.split('?')[0];
          if (path === '/api/checkout') {
            void handleCheckout(request, response, environment);
          } else if (path === '/api/reviews') {
            void handleReviews(request, response, reviews, environment);
          } else {
            next();
          }
        });
      },
    },
  ],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
}));
