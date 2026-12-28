// Checks what jsdom cannot: real pixels, real layout and axe.
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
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

const only = process.argv[2]; // `styles` skips the docs
const browser = await chromium.launch();

// Two boxes at different places round their corners a hair differently, so a few faint corner pixels may vary.
const same = ({ count, most }, message) => assert(count <= 24 && most <= 32, `${message} (${count} values, up to ${most} of 255)`);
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
    await p.goto(`file://${join(tmp, n)}.html`);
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
  const own = await b.locator('#override').evaluate((el) => { const c = getComputedStyle(el); return [c.marginTop, c.marginBottom, c.borderRadius, el.offsetWidth === el.parentElement.clientWidth - 48]; });
  assert.deepEqual(own, ['24px', '0px', '0px', true], 'Tailwind utilities beat component styles');
  return `parity: ${count} comparisons match, and utilities win over components`;
}

/** Every value of every axis has to work on <html> and on an element inside, in both stylesheets. */
async function axes() {
  const { themes, presses, heights, densities } = await import('@presso-ui/tokens');
  const px = (table, name) => Object.fromEntries(Object.entries(table).map(([key, row]) => [key, `${row[name]}px`]));
  const expected = {
    theme: ['--ps-ground', Object.fromEntries(Object.entries(themes).map(([key, theme]) => [key, theme.ground]))],
    press: ['--ps-press-motion', Object.fromEntries(Object.keys(presses).map((key) => [key, `ps-${key}`]))],
    height: ['--ps-h', px(heights, 'h')],
    density: ['--ps-u', px(densities, 'u')],
  };
  let count = 0;
  for (const sheet of ['css', 'tailwind']) {
    const p = await browser.newPage();
    await p.goto(`file://${join(tmp, sheet)}.html`);
    for (const [axis, [variable, values]] of Object.entries(expected)) for (const [value, want] of Object.entries(values)) for (const where of ['html', '#all']) {
      const got = await p.evaluate(([axis, value, variable, where]) => {
        const el = document.querySelector(where);
        el.setAttribute(`data-ps-${axis}`, value);
        const result = getComputedStyle(el).getPropertyValue(variable).trim();
        el.removeAttribute(`data-ps-${axis}`);
        return result;
      }, [axis, value, variable, where]);
      assert.equal(got, want, `${sheet}: ${axis}="${value}" on ${where}`);
      count++;
    }
  }
  return `axes: ${count} values apply on <html> and inside`;
}

const port = 4310;
const base = `http://localhost:${port}`;
async function serve() {
  const server = spawn(join(root, 'node_modules/.bin/next'), ['start', '-p', String(port)], { cwd: join(root, 'apps/docs'), stdio: 'pipe' });
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${base}/ko`).then((r) => r.ok, () => false)) return server;
    await new Promise((done) => setTimeout(done, 250));
  }
  server.kill();
  throw new Error('The docs did not start. Run `npm run docs` first.');
}

const looks = [
  { width: 1200, locale: 'ko', blend: {} },
  { width: 390, locale: 'en', blend: { theme: 'soda', height: 'high' } },
  { width: 760, locale: 'en', blend: { theme: 'roast', density: 'compact', height: 'low' } },
  { width: 390, locale: 'ko', blend: { theme: 'matcha', density: 'roomy' } },
];
/** Every page, each in one of the looks, so that all of them get used many times. */
async function pages() {
  const index = await (await fetch(`${base}/llms.txt`)).text();
  const paths = ['', ...[...index.matchAll(/\/en\/([\w/-]+)\.md/g)].map((m) => `/${m[1]}`)];
  assert(paths.length > 50, `only ${paths.length} pages in llms.txt`);
  const jobs = paths.flatMap((path, i) => [looks[i % 4], looks[(i + 1) % 4]].map((look) => ({ path, ...look })));
  const problems = [];
  await Promise.all(Array.from({ length: 7 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const ctx = await browser.newContext({ viewport: { width: job.width, height: 850 }, reducedMotion: 'reduce' });
      await ctx.addInitScript((blend) => localStorage.setItem('presso-blend', JSON.stringify(blend)), job.blend);
      const p = await ctx.newPage();
      const name = `/${job.locale}${job.path} ${job.width} ${job.blend.theme ?? 'auto'}`;
      p.on('pageerror', (e) => problems.push(`${name}: ${e.message.slice(0, 300)}`));
      p.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`${name}: ${m.text().slice(0, 300)}`));
      await p.goto(`${base}/${job.locale}${job.path}`, { waitUntil: 'networkidle' });
      const scroll = await p.evaluate(() => document.documentElement.scrollWidth);
      if (scroll > job.width) problems.push(`${name}: scrolls sideways to ${scroll}`);
      if ((await p.locator('body').innerText()).includes('undefined')) problems.push(`${name}: shows the word undefined`);
      await p.addScriptTag({ path: require.resolve('axe-core') });
      const { violations } = await p.evaluate(() => axe.run());
      problems.push(...violations.map((v) => `${name}: ${v.id}: ${v.nodes.slice(0, 2).map((n) => n.html.slice(0, 160)).join(' | ')}`));
      if (shots) await p.screenshot({ path: join(shots, `${job.locale}${job.path.replaceAll('/', '-') || '-home'}-${job.width}.png`), fullPage: true });
      await ctx.close();
    }
  }));
  assert.deepEqual([...new Set(problems)], []);
  return `docs: ${paths.length} pages, no errors, axe clean`;
}

async function behaviour() {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 850 }, locale: 'en-US' });
  const p = await ctx.newPage();
  await p.goto(base);
  assert.match(p.url(), /\/en$/, 'an English reader lands on /en');
  await p.goto(`${base}/en/react/components/button`, { waitUntil: 'networkidle' });
  const hold = p.getByRole('button', { name: 'Hold to delete' });
  await hold.click({ delay: 200 });
  assert.equal(await p.locator('.ps-toast').count(), 0, 'a short press must not delete');
  await hold.click({ delay: 1000 });
  assert.equal(await p.locator('.ps-toast').textContent(), 'Deleted');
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

  await p.goto(`${base}/en/components/dialog`, { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Open dialog' }).click();
  await p.keyboard.press('Escape');
  assert.equal(await p.getByRole('dialog').count(), 0);
  assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Open dialog', 'focus returns');

  // Chosen on one page, kept on the next load, with no steel frame in between.
  await p.goto(`${base}/en/foundation/blend`, { waitUntil: 'networkidle' });
  await p.locator('label', { hasText: 'Roast' }).click();
  await p.goto(`${base}/en/components/tag`, { waitUntil: 'commit' });
  await p.waitForSelector('.page');
  const ground = () => p.evaluate(() => getComputedStyle(document.querySelector('.page')).backgroundColor);
  assert.equal(await ground(), 'rgb(25, 26, 28)', 'the blend is there before hydration');
  await p.goto(`${base}/en#matcha-click-high-roomy`, { waitUntil: 'networkidle' });
  assert.equal(await ground(), 'rgb(170, 199, 155)', 'a shared link wins');
  await p.goto(`${base}/en/react/install`, { waitUntil: 'networkidle' });
  assert.equal(await ground(), 'rgb(25, 26, 28)', 'but does not replace your own');

  for (const [path, type] of [['/llms.txt', 'text/plain'], ['/ko/llms.txt', 'text/plain'], ['/ko/react/components/button.md', 'text/markdown'], ['/sitemap.xml', 'application/xml']]) {
    const r = await fetch(base + path);
    assert(r.ok && r.headers.get('content-type').startsWith(type), `${path}: ${r.status} ${r.headers.get('content-type')}`);
  }
  assert.equal((await fetch(`${base}/ko/nope`)).status, 404);
  assert.match((await fetch(`${base}/ko/start.md`)).url, /\/ko\/react\/install\.md$/, 'old addresses still lead somewhere');
  assert.match((await fetch(base, { headers: { 'accept-language': 'ko-KR,ko;q=0.9' } })).url, /\/ko$/);
  await ctx.close();
  return 'behaviour: hold, travel, dialog focus, blend memory, shared link, text pages';
}

const server = only === 'styles' ? undefined : await serve();
const jobs = [parity(), axes(), ...(server ? [behaviour(), pages()] : [])];
const results = await Promise.allSettled(jobs);
for (const r of results) console.log(r.status === 'fulfilled' ? `ok   ${r.value}` : `FAIL ${r.reason.message}`);
await browser.close();
server?.kill();
process.exitCode = results.some((r) => r.status === 'rejected') ? 1 : 0;
