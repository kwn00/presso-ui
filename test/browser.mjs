// Checks what jsdom cannot: real pixels, real layout and axe.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { markup, pairs } from './fixture.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve(import.meta.dirname, '..');
const tmp = join(root, 'node_modules/.cache/presso');
const shots = process.env.SHOTS;
mkdirSync(tmp, { recursive: true });
if (shots) mkdirSync(shots, { recursive: true });

const page = (css) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>t</title><style>${css}</style><body style="margin:0">${markup}${pairs}</body></html>`;
writeFileSync(join(tmp, 'markup.html'), markup + pairs);
writeFileSync(join(tmp, 'in.css'), '@import "tailwindcss" source(none);\n@source "./markup.html";\n@import "@presso-ui/tailwind";');
execFileSync(join(root, 'node_modules/.bin/tailwindcss'), ['-i', join(tmp, 'in.css'), '-o', join(tmp, 'out.css')], { cwd: root, stdio: 'pipe' });
writeFileSync(join(tmp, 'css.html'), page(readFileSync(join(root, 'packages/css/dist/presso.css'), 'utf8')));
writeFileSync(join(tmp, 'tailwind.html'), page(readFileSync(join(tmp, 'out.css'), 'utf8')));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  const file = path.startsWith('/t/') ? join(tmp, path.slice(3)) : join(root, 'apps/docs/dist', path === '/' ? 'index.html' : path);
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch();
const fonts = (ctx) => ctx.route('**/npm/pretendard@1.3.9/**', (r) => r.fulfill({ path: join(root, 'node_modules/pretendard', r.request().url().split('pretendard@1.3.9/')[1]) }));

// Two boxes at different places round their corners a hair differently, so a few faint corner pixels may vary.
const same = ({ count, most }, message) => assert(count <= 24 && most <= 12, `${message} (${count} values, up to ${most} of 255)`);
const diff = (p, x, y) => p.evaluate(async (pair) => {
  const [a, b] = await Promise.all(pair.map(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d');
    canvas.drawImage(image, 0, 0);
    return canvas.getImageData(0, 0, image.width, image.height);
  }));
  if (a.width !== b.width || a.height !== b.height) return { count: Infinity, most: 255 };
  let count = 0;
  let most = 0;
  a.data.forEach((v, i) => { const d = Math.abs(v - b.data[i]); most = Math.max(most, d); if (d > 3) count++; });
  return { count, most };
}, [x.toString('base64'), y.toString('base64')]);

async function parity() {
  const [a, b] = await Promise.all(['css', 'tailwind'].map(async (n) => {
    const p = await browser.newPage({ viewport: { width: 760, height: 1200 }, reducedMotion: 'reduce' });
    await p.goto(`${base}/t/${n}.html`);
    await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    return p;
  }));
  let count = 0;
  for (const theme of ['steel', 'roast', 'matcha', 'soda']) for (const height of ['low', 'high']) {
    const [x, y] = await Promise.all([a, b].map(async (p) => {
      await p.evaluate(([t, h]) => { document.documentElement.dataset.psTheme = t; document.documentElement.dataset.psHeight = h; }, [theme, height]);
      await p.waitForTimeout(150);
      return p.locator('#all').screenshot();
    }));
    same(await diff(a, x, y), `CSS and Tailwind differ in ${theme}/${height}`);
    for (const id of ['accent', 'solid']) {
      const [c, u] = await Promise.all([b.locator(`[data-a=${id}]`).screenshot(), b.locator(`[data-b=${id}]`).screenshot()]);
      same(await diff(b, c, u), `class and utility ${id} differ in ${theme}/${height}`);
    }
    count += 3;
  }
  return `parity: ${count} comparisons match`;
}

async function docs(width, hash, locale) {
  const ctx = await browser.newContext({ viewport: { width, height: 850 }, locale, reducedMotion: 'reduce' });
  await fonts(ctx);
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.goto(`${base}/#${hash}`);
  await p.waitForSelector('.part');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, 'page scrolls sideways');
  await p.addScriptTag({ path: require.resolve('axe-core') });
  const { violations } = await p.evaluate(() => axe.run());
  assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 140)).join(' | ')}`), [], `axe ${hash} ${width}`);
  if (shots) await p.screenshot({ path: join(shots, `${hash}-${width}-${locale}.png`), fullPage: true });
  assert.deepEqual(errors, []);
  await ctx.close();
  return `docs ${hash} ${width} ${locale}: axe clean`;
}

async function behaviour() {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 850 }, locale: 'en-US' });
  await fonts(ctx);
  const p = await ctx.newPage();
  await p.goto(base);
  const hold = p.locator('.part').filter({ hasText: 'Screen readers get' }).getByRole('button', { name: 'Hold to delete' });
  await hold.click({ delay: 200 });
  assert.equal(await p.locator('.ps-toast').count(), 0, 'a short press must not delete');
  await hold.click({ delay: 1000 });
  assert.equal(await p.locator('.ps-toast').textContent(), 'Deleted');
  await p.locator('header label', { hasText: 'Roast' }).click();
  assert.match(p.url(), /#roast-bump-mid-regular$/);
  await p.getByRole('button', { name: 'Open dialog' }).click();
  await p.keyboard.press('Escape');
  assert.equal(await p.getByRole('dialog').count(), 0);
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Open dialog', 'focus returns');
  const btn = p.getByRole('button', { name: 'Preview' });
  await btn.scrollIntoViewIfNeeded();
  await p.mouse.move(0, 0);
  await p.waitForTimeout(200);
  const before = (await btn.boundingBox()).y;
  await btn.hover();
  await p.mouse.down();
  await p.waitForTimeout(250);
  assert.equal(Math.round((await btn.boundingBox()).y - before), 4, 'a pressed cap travels its full height');
  await p.mouse.up();
  await ctx.close();
  return 'behaviour: hold, share link, dialog focus, travel';
}

const only = process.argv[2];
const jobs = only === 'parity' ? [parity()] : [parity(), behaviour(), docs(1200, 'steel-bump-mid-regular', 'ko-KR'), docs(390, 'steel-bump-mid-regular', 'ko-KR'), docs(1200, 'roast-click-low-compact', 'en-US'), docs(1200, 'matcha-smooth-high-roomy', 'en-US'), docs(390, 'soda-bump-mid-regular', 'en-US')];
const results = await Promise.allSettled(jobs);
for (const r of results) console.log(r.status === 'fulfilled' ? `ok   ${r.value}` : `FAIL ${r.reason.message}`);
await browser.close();
server.close();
process.exitCode = results.some((r) => r.status === 'rejected') ? 1 : 0;
