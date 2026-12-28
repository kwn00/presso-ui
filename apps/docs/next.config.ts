import { join } from 'node:path';
import type { NextConfig } from 'next';
import { moved } from './content/moved';

const config: NextConfig = {
  turbopack: { root: join(import.meta.dirname, '../..') },
  outputFileTracingRoot: join(import.meta.dirname, '../..'),
  experimental: { globalNotFound: true },
  redirects: async () => [
    { source: '/', has: [{ type: 'header', key: 'accept-language', value: 'ko.*' }], destination: '/ko', permanent: false },
    { source: '/', destination: '/en', permanent: false },
    ...Object.entries(moved).flatMap(([from, to]) => ['', '.md'].map((end) => ({ source: `/:lang(ko|en)/${from}${end}`, destination: `/:lang/${to}${end}`, permanent: false }))),
  ],
  rewrites: async () => [{ source: '/:lang(ko|en).md', destination: '/:lang/llms.txt' }, { source: '/:lang(ko|en)/:path*.md', destination: '/md/:lang/:path*' }],
};
export default config;
