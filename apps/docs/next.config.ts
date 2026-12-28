import { join } from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  turbopack: { root: join(import.meta.dirname, '../..') },
  outputFileTracingRoot: join(import.meta.dirname, '../..'),
  experimental: { globalNotFound: true },
  redirects: async () => [
    { source: '/', has: [{ type: 'header', key: 'accept-language', value: 'ko.*' }], destination: '/ko', permanent: false },
    { source: '/', destination: '/en', permanent: false },
    { source: '/:lang(ko|en)/components', destination: '/:lang/components/button', permanent: false },
  ],
  rewrites: async () => [{ source: '/:lang(ko|en)/:path*.md', destination: '/md/:lang/:path*' }],
};
export default config;
