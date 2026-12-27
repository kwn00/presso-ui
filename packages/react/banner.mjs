// Components use hooks, so mark both bundles for React Server Components.
import { readFileSync, writeFileSync } from 'node:fs';
for (const file of ['index.js', 'index.cjs']) {
  const url = new URL(`./dist/${file}`, import.meta.url);
  const code = readFileSync(url, 'utf8');
  if (!code.startsWith('"use client"')) writeFileSync(url, `"use client";\n${code}`);
}
