import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
          },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Permissions-Policy', value: 'camera=(), display-capture=(), geolocation=()' },
        ],
      },
      {
        source: '/',
        headers: [
          {
            key: 'Permissions-Policy',
            value: 'camera=(), display-capture=(), geolocation=(), microphone=()',
          },
        ],
      },
    ];
  },
};
export default nextConfig;
