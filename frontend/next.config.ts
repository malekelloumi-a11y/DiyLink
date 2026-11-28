import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:4000';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'http', hostname: 'localhost' }],
  },
  // Proxie /api et /uploads vers le backend Express : le cookie de session devient ainsi
  // un cookie "same-site" pour le navigateur (pas de souci CORS, lisible côté middleware).
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${apiOrigin}/api/:path*` },
      { source: '/uploads/:path*', destination: `${apiOrigin}/uploads/:path*` },
    ];
  },
};

export default withNextIntl(nextConfig);
