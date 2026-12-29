// Checks what jsdom cannot: real pixels, real layout and axe.
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { markup, pairs } from './fixture.mjs';

const require = createRequire(import.meta.url);
const playwright = require('playwright');
/** `BROWSER=webkit` runs everything in Safari's engine but the pixels, real touch and high contrast, which only Chromium offers here. */
const engine = process.env.BROWSER ?? 'chromium';
const chrome = engine === 'chromium';
const phone = { hasTouch: true, ...(engine === 'firefox' ? {} : { isMobile: true }) };
/** Headless Chromium hides scrollbars, but a Mac with a mouse shows them, and they take up room. */
const launch = (options = {}) => playwright[engine].launch(options);
const launchWithScrollbars = () => launch(chrome ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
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
const browser = await launch();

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

/** States and settings that only a real browser shows, in both stylesheets. */
async function states() {
  for (const sheet of ['css', 'tailwind']) {
    const css = readFileSync(sheet === 'css' ? join(root, 'packages/css/dist/presso.css') : join(tmp, 'out.css'), 'utf8');
    const open = async (body, options = {}) => {
      const ctx = await browser.newContext({ viewport: { width: 640, height: 500 }, ...options });
      const p = await ctx.newPage();
      await p.setContent(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><style>${css}</style><style>*{transition:none!important;animation:none!important}</style><body class="ps" style="margin:0;padding:16px">${body}`);
      return p;
    };
    const look = (el) => { const c = getComputedStyle(el); return [c.backgroundColor, c.color, c.transform].join(); };

    // Hovering must not undo a state.
    const attrs = ['aria-pressed="true"', 'aria-current="page"', 'disabled', 'aria-disabled="true"'];
    const tones = ['', 'ps-accent', 'ps-solid', 'ps-low'];
    let p = await open(tones.flatMap((tone) => attrs.map((attr) => `<button class="ps-btn ${tone}" ${attr}>x</button>`)).join(' '));
    for (const button of await p.locator('button').all()) {
      const rest = await button.evaluate(look);
      await button.hover({ force: true });
      assert.equal(await button.evaluate(look), rest, `${sheet}: hover changes ${await button.evaluate((el) => el.outerHTML)}`);
    }

    // hidden hides, and long labels stay on a small screen.
    const long = 'Can I change the address after I have already ordered something?';
    p = await open(`<div class="ps-row" hidden>x</div><button class="ps-btn" hidden>x</button><div class="ps-error" hidden>x</div>
      <button class="ps-btn">${long}</button><div class="ps-row"><button class="ps-btn">${long}</button><button class="ps-btn ps-wide">Save and leave</button></div>
      <details class="ps-accordion"><summary class="ps-btn ps-block"><span>${long}</span></summary></details><span class="ps-tip" style="float:right"><button class="ps-btn ps-square" aria-label="a">x</button><span role="tooltip">A rather long name for it</span></span>`, { viewport: { width: 320, height: 600 } });
    assert.equal(await p.locator('[hidden]:visible').count(), 0, `${sheet}: hidden is visible`);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320, `${sheet}: scrolls sideways at 320px`);

    // Taking hold of the slider's thumb does not move it.
    for (const value of [0, 50, 100]) {
      p = await open(`<div class="ps-slider" style="--ps-value:${value}"><i></i><input type="range" value="${value}" aria-label="a"><output class="ps-cap">${value}</output></div>`);
      const box = await p.locator('output').boundingBox();
      for (const x of [6, box.width / 2, box.width - 6]) {
        // Firefox puts the middle of any range's thumb under the pointer, wherever it is pressed.
        if (engine === 'firefox' && x !== box.width / 2) continue;
        await p.mouse.click(box.x + x, box.y + 20);
        assert.equal(await p.locator('input').inputValue(), String(value), `${sheet}: the thumb jumps from ${value}`);
      }
    }

    // Big enough for a finger, at any density.
    p = await open('<div data-ps-density="compact"><button class="ps-btn">x</button><button class="ps-btn ps-low">x</button><button class="ps-btn ps-low ps-square">x</button><div class="ps-calendar-grid"><button class="ps-day">1</button></div></div>', phone);
    for (const [i, height] of (await p.locator('button').evaluateAll((all) => all.map((el) => el.offsetHeight))).entries()) assert(height >= 44, `${sheet}: button ${i} is ${height}px on touch`);

    if (chrome) {
      // Without backgrounds and shadows, there are still edges, and a choice still shows.
      p = await open('<button class="ps-btn">x</button><button class="ps-btn" aria-pressed="true">x</button><input class="ps-input" aria-label="a"><label class="ps-check"><input type="checkbox"><i></i></label>', { forcedColors: 'active' });
      const edges = await p.locator('.ps-btn, .ps-input, .ps-check > i').evaluateAll((all) => all.map((el) => getComputedStyle(el).borderTopWidth));
      assert.deepEqual(edges, ['1px', '1px', '1px', '1px'], `${sheet}: no edges in high contrast`);
      const [plain, chosen] = await p.locator('.ps-btn').evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
      assert.notEqual(plain, chosen, `${sheet}: a choice does not show in high contrast`);

      const both = await open('<button class="ps-btn" aria-pressed="true" disabled>x</button><button class="ps-btn" disabled>x</button>', { forcedColors: 'active' });
      const [down, off] = await both.locator('.ps-btn').evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor));
      assert.equal(down, off, `${sheet}: grey text on a highlight cannot be read`);
    }

    // Buttons share a row, and keep their line where there is room.
    const lines = (p, at = 'button') => p.locator(at).evaluateAll((all) => all.map((el) => Math.round(el.offsetHeight / 27)));
    const rows = `<div class="ps-row" id="wide"><button class="ps-btn">Save</button><button class="ps-btn ps-wide">Save</button></div>
      <div class="ps-row" id="field"><input class="ps-input" aria-label="a"><button class="ps-btn"><span>Send code</span></button></div>
      <div style="display:flex;justify-content:space-between"><h1 style="margin:0">A title that is long enough to need more than one line</h1><div class="ps-row" id="header"><button class="ps-btn"><span>Download report</span></button><button class="ps-btn"><span>New order</span></button></div></div>
      <div style="display:flex"><p>${'Some more words to read. '.repeat(9)}</p><span class="ps-tip" id="tip"><button class="ps-btn"><span>Share page</span></button><span role="tooltip">x</span></span></div>`;
    for (const width of [390, 760]) {
      p = await open(rows, { viewport: { width, height: 900 } });
      const [narrow, wide] = await p.locator('#wide button').evaluateAll((all) => all.map((el) => el.offsetWidth));
      assert(wide > narrow * 1.5, `${sheet}: at ${width}px wide is ${wide}px beside ${narrow}px`);
      assert.deepEqual(await lines(p, '#field button, #tip button'), [2, 2], `${sheet}: at ${width}px a label breaks although there is room`);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, `${sheet}: rows scroll sideways at ${width}px`);
      if (width > 600) assert.equal(new Set(await p.locator('#header button').evaluateAll((all) => all.map((el) => el.offsetTop))).size, 1, `${sheet}: buttons in a header stack up`);
    }

    // Chrome keeps the picker of a date at the right edge, and a disabled file button is flat.
    p = await open('<input class="ps-input" type="date" aria-label="a" style="width:300px"><input class="ps-input" type="file" aria-label="b" disabled>');
    const flat = await p.locator('[type=file]').evaluate((el) => getComputedStyle(el, '::file-selector-button').backgroundColor);
    assert.equal(flat, 'rgba(0, 0, 0, 0)', `${sheet}: the button of a disabled file field looks raised`);
    if (chrome) {
      await p.addStyleTag({ content: '[type=date]::-webkit-calendar-picker-indicator{background:#f00;opacity:1}' });
      const shot = (await p.locator('[type=date]').screenshot()).toString('base64');
      const last = await p.evaluate(async (data) => {
        const image = Object.assign(new Image(), { src: `data:image/png;base64,${data}` });
        await image.decode();
        const c = Object.assign(document.createElement('canvas'), { width: image.width, height: 1 }).getContext('2d');
        c.drawImage(image, 0, -Math.round(image.height / 2));
        const row = c.getImageData(0, 0, image.width, 1).data;
        return Array.from({ length: image.width }, (_, x) => x).findLast((x) => row[x * 4] > 240 && row[x * 4 + 1] < 20) ?? 0;
      }, shot);
      assert(last > 260, `${sheet}: the picker of a date sits at ${last} of 300`);
    }

    // A theme on <html> reaches the bottom of the page.
    p = await open('x');
    await p.evaluate(() => { document.documentElement.dataset.psTheme = 'roast'; document.body.removeAttribute('style'); });
    assert.deepEqual(await p.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).margin]), ['rgb(25, 26, 28)', '0px']);
    for (const ctx of browser.contexts()) if (ctx.pages().includes(p)) await ctx.close();
  }
  return `states: hover, hidden, 320px, slider, touch size, rows, whole page${chrome ? ', high contrast' : ''}`;
}

/** Asks again for up to two seconds, because a machine may be slow to draw. */
async function until(read, want, message) {
  let got;
  for (let i = 0; i < 40; i++) {
    got = await read();
    if (got === want) return;
    await new Promise((done) => setTimeout(done, 50));
  }
  assert.equal(got, want, message);
}

/** Playwright now and then misses that a window of Firefox has its new size, and waits for ever. Another change wakes it up. */
async function resize(p, width, height) {
  const done = p.setViewportSize({ width, height });
  let timer;
  const late = new Promise((then) => { timer = setTimeout(then, 10_000, true); });
  if (await Promise.race([done, late]) === true) {
    await p.setViewportSize({ width: width + 1, height });
    await p.setViewportSize({ width, height });
  }
  clearTimeout(timer);
  await done;
}

/** What each part is busy with, to name it when a browser stops answering. */
const doing = { react: new Set(), pages: new Set() };
async function limited(part) {
  let timer;
  const late = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error(`${part.name} got no answer for four minutes: ${[...(doing[part.name] ?? [])].join(' / ')}`)), 240_000);
  });
  return Promise.race([part(), late]).finally(() => clearTimeout(timer));
}

/** Dialogs, toasts and holds in React, where the browser itself takes part. */
async function react() {
  await build({ entryPoints: [join(root, 'test/screens.tsx')], bundle: true, outfile: join(tmp, 'app.js'), jsx: 'automatic', define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'error' });
  const html = `<!doctype html><html lang="en" data-ps-theme="steel"><title>t</title><style>${readFileSync(join(root, 'packages/css/dist/presso.css'), 'utf8')}</style><body><div id="root"></div><script src="app.js"></script>`;
  writeFileSync(join(tmp, 'app.html'), html);
  const browser = await launchWithScrollbars();
  let at;
  const opened = [];
  const open = async (name, options = {}) => {
    at = name;
    doing.react.add(name);
    const ctx = await browser.newContext({ viewport: { width: 700, height: 600 }, ...options });
    ctx.setDefaultTimeout(chrome ? 5000 : 15_000);
    opened.push(ctx);
    const p = await ctx.newPage();
    p.on('pageerror', (e) => assert.fail(`${name}: ${e.message}`));
    await p.goto(`file://${join(tmp, 'app.html')}#${name}`);
    // Drawn, and past the effects that open a dialog.
    await p.waitForFunction(() => document.querySelector('#root').childElementCount > 0);
    await p.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 30))));
    return p;
  };
  const log = (p) => p.evaluate(() => window.log.join());
  /** Whether what has the focus shows between the top of the dialog and its buttons, and stays there. Firefox scrolls a moment after the key. */
  const clear = (p) => p.evaluate(() => new Promise((done) => {
    const shows = () => { const { top, bottom } = document.activeElement.getBoundingClientRect(); return top >= document.querySelector('dialog').getBoundingClientRect().top && bottom <= document.querySelector('.ps-dialog-actions').getBoundingClientRect().top; };
    if (!shows()) done(false); else setTimeout(() => done(shows()), 60);
  }));
  const middle = async (thing) => { const box = await thing.boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
  const modals = (p) => p.evaluate(() => document.querySelectorAll('dialog:modal').length);
  const screens = [
    async () => {
      const p = await open('loading');
      await p.getByRole('button', { name: 'More' }).click();
      await p.getByText('Late').waitFor();
      assert.deepEqual([await modals(p), await log(p)], [1, ''], 'a dialog survives loading behind it');
    },
    async () => {
      const p = await open('refuse');
      for (let i = 1; i <= 6; i++) {
        await p.keyboard.press('Escape');
        // Now and then Chromium closes it whatever the page says, and tells the page a moment later.
        await until(async () => `${await modals(p)} ${await log(p)}`, `1 ${Array(i).fill('ask').join()}`, `Escape ${i} asks once and closes nothing`);
      }
    },
    async () => {
      const p = await open('nested');
      await p.getByRole('button', { name: 'Yes' }).click();
      await p.waitForTimeout(100);
      await p.getByRole('button', { name: 'Undo' }).click();
      assert.deepEqual([await modals(p), await log(p)], [1, 'undone'], 'Undo works above the dialog that is left');
    },
    async () => {
      // Nothing but a way out: that key stays beside the title, however far one reads.
      const p = await open('terms');
      const close = p.getByRole('button', { name: 'Close' });
      const place = () => close.evaluate((el) => { const [a, d] = [el.getBoundingClientRect(), el.closest('dialog').getBoundingClientRect()]; return [a.top >= d.top && a.bottom < d.top + 90, a.right < d.right && a.left > d.left + d.width / 2].join(); });
      assert.equal(await place(), 'true,true', 'the way out is at the top right');
      await p.evaluate(() => { document.querySelector('dialog').scrollTop = 900; });
      await until(place, 'true,true', 'and stays there');
      const [x, y] = await middle(close);
      await p.mouse.click(x, y);
      await p.mouse.click(x + 3, y + 2, { clickCount: 2 });
      await p.mouse.click(x + 1, y, { clickCount: 3 });
      await until(() => modals(p), 0, 'it closes');
      assert.equal(await log(p), 'close', 'the presses that follow at once do not reach what is underneath');
      await p.mouse.click(x - 200, y + 200);
      assert.equal(await log(p), 'close,under', 'but a press somewhere else does');
      await p.waitForTimeout(700);
      await p.mouse.click(x, y);
      assert.equal(await log(p), 'close,under,under', 'and a later one in the same place too');
    },
    async () => {
      // What scrolls under the edges has invisible inputs of its own.
      const p = await open('switches');
      const [close, save] = [await middle(p.getByRole('button', { name: 'Close' })), await middle(p.getByRole('button', { name: 'Save' }))];
      const hit = await p.evaluate(async ([close, save]) => {
        const d = document.querySelector('dialog'), wrong = [];
        for (let y = 0; y < 400; y += 9) {
          d.scrollTop = y;
          await new Promise((done) => requestAnimationFrame(done));
          for (const [x, at] of [close, save, [close[0] + 14, close[1] + 14]]) if (!document.elementFromPoint(x, at).closest('.ps-btn')) wrong.push(y);
        }
        return wrong;
      }, [close, save]);
      assert.deepEqual(hit, [], 'the buttons at the edges take their own presses');
    },
    async () => {
      const p = await open('asksfar');
      const seen = await p.evaluate(() => { const [f, a] = [document.activeElement, document.querySelector('.ps-dialog-actions')]; return [f.labels?.[0]?.textContent, f.getBoundingClientRect().bottom <= a.getBoundingClientRect().top]; });
      assert.deepEqual(seen, ['Second', true], 'a field that asks for the focus gets it, and shows, wherever it is');
    },
    async () => {
      const p = await open('native');
      const at = await middle(p.getByRole('button', { name: 'OK' }));
      await p.mouse.click(...at);
      await p.mouse.click(...at);
      await until(() => log(p), 'close', 'a dialog that closes itself is guarded as well');
    },
    async () => {
      const p = await open('wizard');
      await p.getByText('Step 0').waitFor();
      const at = await middle(p.getByRole('button', { name: 'Next' }));
      await p.mouse.click(...at);
      await p.getByText('Step 1').waitFor();
      await p.mouse.click(...at);
      assert.equal(await log(p), 'next,next', 'a dialog that was only hidden while it loads can be pressed at once');
    },
    async () => {
      const p = await open('opener');
      await p.getByRole('button', { name: 'Open' }).focus();
      await p.keyboard.down('Enter');
      for (let i = 0; i < 4; i++) await p.keyboard.down('Enter');
      await p.keyboard.up('Enter');
      assert.equal(await modals(p), 1, 'the key that opens a dialog does not close it again');
      assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Terms');
      await p.keyboard.press('Tab');
      assert.equal(await p.evaluate(() => document.activeElement.ariaLabel), 'Close', 'the way out is one Tab away');
    },
    async () => {
      // The ring of the first option and what it is made of are whole while nothing is scrolled.
      const p = await open('option');
      const seen = await p.evaluate(() => { const [h, o] = ['.ps-dialog-head', '.ps-option'].map((q) => document.querySelector(q)); return [Math.round(o.getBoundingClientRect().top - h.getBoundingClientRect().bottom) >= 6, getComputedStyle(h, '::after').content]; });
      assert.deepEqual(seen, [true, 'none'], 'the title does not cover what follows');
    },
    ...(chrome ? [async () => {
      const p = await open('slow');
      const at = await middle(p.getByRole('button', { name: 'Close' }));
      await p.mouse.move(...at);
      await Promise.all([p.mouse.down(), p.mouse.up(), p.mouse.down(), p.mouse.up()]);
      await p.waitForTimeout(300);
      assert.equal(await log(p), '', 'a busy page hears of the second press late, and drops it all the same');
    }, async () => {
      const p = await open('terms', { viewport: { width: 390, height: 700 }, ...phone });
      const cdp = await p.context().newCDPSession(p);
      const finger = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y]) => ({ x, y })) });
      const [x, y] = await middle(p.getByRole('button', { name: 'Close' }));
      await p.touchscreen.tap(x, y);
      await finger('touchStart', [[x, y]]);
      for (let i = 1; i < 6; i++) await finger('touchMove', [[x, y + 20 * i]]);
      await finger('touchEnd', []);
      await p.touchscreen.tap(80, 500);
      await until(() => log(p), 'close,under', 'a swipe that starts there costs nobody a press');
    }, async () => {
      const p = await open('vanishing', { viewport: { width: 390, height: 700 }, ...phone });
      await p.evaluate(() => { document.addEventListener('click', (event) => window.log.push(event.target.tagName)); });
      const cdp = await p.context().newCDPSession(p);
      const [x, y] = await middle(p.getByRole('button', { name: 'Hold to delete' }));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await p.waitForTimeout(260);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.waitForTimeout(200);
      assert.deepEqual([await modals(p), await log(p)], [0, ''], 'a finger that is lifted after the dialog went presses nothing');
    }] : []),
    async () => {
      const p = await open('draft');
      await p.mouse.click(20, 20);
      await p.waitForTimeout(100);
      assert.deepEqual([await modals(p), await log(p)], [1, ''], 'a press outside keeps what was typed');
      await p.keyboard.press('Escape');
      await until(async () => `${await modals(p)} ${await log(p)}`, '0 close', 'Escape still closes it');
    },
    ...[['adding', 700, 600], ['adding', 340, 560], ['small', 700, 600], ['small', 700, 190]].map(([name, width, height]) => async () => {
      const p = await open(name, { viewport: { width, height } });
      const button = p.getByRole('button', { name: 'Add' });
      await button.click();
      await p.getByRole('button', { name: 'Undo' }).waitFor();
      // It moves in, so ask until it rests.
      await until(() => p.evaluate(() => {
        const [t, a] = ['.ps-toast', '.ps-dialog-actions > .ps-btn'].map((q) => document.querySelector(q).getBoundingClientRect());
        return `${t.bottom <= a.top || t.top >= a.bottom ? 'apart' : 'over them'}, ${t.top >= 0 && t.bottom <= innerHeight ? 'inside' : 'cut off'}`;
      }), 'apart, inside', `${name} at ${width}x${height}: the toast leaves the buttons free`);
      await p.getByRole('button', { name: 'Undo' }).click();
      assert.equal(await log(p), 'undone');
    }),
    ...['grows', 'rises'].map((name) => async () => {
      const p = await open(name, { viewport: { width: 420, height: 600 } });
      const apart = () => p.evaluate(() => { const [t, a] = ['.ps-toast', '.ps-dialog-actions'].map((q) => document.querySelector(q)?.getBoundingClientRect()); return Boolean(t && a) && (t.bottom <= a.top || t.top >= a.bottom); });
      if (name === 'rises') await until(apart, true, 'the toast leaves the buttons of a rising sheet free');
      await p.waitForTimeout(700);
      await until(apart, true, `${name}: the toast makes way when the dialog changes`);
    }),
    ...(chrome ? [async () => {
      const first = (p) => p.evaluate(() => document.activeElement.labels?.[0]?.textContent || document.activeElement.textContent || document.activeElement.ariaLabel);
      const touch = { viewport: { width: 390, height: 700 }, ...phone };
      assert.equal(await first(await open('refuse', touch)), 'Unsaved', 'a finger does not get a keyboard it did not ask for');
      assert.equal(await first(await open('asks', touch)), 'Second', 'unless the field asks for it');
      const quiet = await open('hears', touch);
      assert.deepEqual([await first(quiet), await log(quiet)], ['Name', ''], 'the field never had the focus, so it has nothing to complain about');
    }] : []),
    async () => {
      const p = await open('vanishing');
      await p.getByRole('button', { name: 'Hold to delete' }).hover();
      await p.mouse.down();
      await p.waitForTimeout(1100);
      assert.equal(await log(p), '', 'a hold ends when its dialog closes');
    },
    ...['', 'body{overflow-x:hidden}', 'html{overflow-y:scroll}', 'body{container-type:inline-size}'].flatMap((style) => ['page', 'short'].map((name) => async () => {
      const at = `${name} with ${style || 'no style of its own'}`;
      const p = await open(name);
      if (style) await p.addStyleTag({ content: style });
      const state = () => p.evaluate(() => [scrollY, Math.round(document.querySelector('#header').getBoundingClientRect().width), Math.round(document.querySelector('#header').getBoundingClientRect().top)].join());
      if (name === 'page') await p.evaluate(() => scrollTo(0, 500));
      const before = await state();
      await p.getByRole('button', { name: 'Open' }).click();
      const seen = await p.evaluate(() => { const d = document.querySelector('dialog'); const inside = (el) => { const [a, b] = [el.getBoundingClientRect(), d.getBoundingClientRect()]; return a.top >= b.top && a.bottom <= b.bottom; }; return [d.scrollTop, inside(d.querySelector('h2')), inside(d.querySelector('button')), d.scrollHeight > d.clientHeight]; });
      assert.deepEqual(seen, [0, true, true, true], `${at}: a long dialog opens at its title, with its button in sight`);
      for (const [x, y] of [[20, 300], [350, 300]]) {
        await p.mouse.move(x, y);
        await p.mouse.wheel(0, 400);
        await p.waitForTimeout(150);
      }
      assert.equal(await state(), before, `${at}: the page moved behind a dialog`);
      await p.getByRole('button', { name: 'Agree' }).click();
      assert.equal(await state(), before, `${at}: the page moved when the dialog closed`);
      if (name === 'page') {
        await p.mouse.wheel(0, 300);
        await until(() => p.evaluate(() => scrollY > 600), true, `${at}: the page scrolls again`);
      }
    })),
    async () => {
      const p = await open('rows');
      const list = p.getByRole('menu');
      const whole = async (at) => {
        const shown = await list.evaluate((el) => [...el.children].map((item) => { const r = item.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.left + 20, r.top + 4)) && el.contains(document.elementFromPoint(r.right - 20, r.bottom - 4)); }));
        assert.deepEqual(shown, [true, true, true, true], `${at}: part of the menu is hidden`);
      };
      const top = () => p.evaluate(() => document.querySelector('#scroller').scrollTop);
      for (const i of [0, 3]) {
        const button = p.getByRole('button', { name: `More ${i}` });
        await button.scrollIntoViewIfNeeded();
        const before = await top();
        await button.click();
        await whole(`row ${i}`);
        assert.equal(await top(), before, 'opening a menu scrolls nothing');
        await p.keyboard.press('Escape');
      }
      await p.getByRole('button', { name: 'More 3' }).click();
      const gap = () => p.evaluate(() => Math.round(document.querySelector('[role=menu]').getBoundingClientRect().top - document.querySelector('.ps-menu:has([role=menu])').getBoundingClientRect().bottom));
      const beside = await gap();
      await p.evaluate(() => { document.querySelector('#scroller').scrollTop += 30; });
      await until(gap, beside, 'a menu follows its button');
      await p.evaluate(() => { document.querySelector('#scroller').scrollTop = 600; });
      await list.waitFor({ state: 'detached' });
      assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'More 3', 'focus goes back when the button scrolls away');
    },
    async () => {
      const focus = (p) => p.evaluate(() => [document.activeElement.textContent || document.activeElement.ariaLabel, document.querySelector('dialog').scrollTop].join());
      const deep = await open('deep');
      assert.equal(await focus(deep), 'Notice,0', 'a dialog starts at its title when all there is to focus is far down');
      await deep.keyboard.press('Tab');
      assert.match(await focus(deep), /^Link 24/, 'and Tab goes on from there');
      for (const name of ['Link 24', 'Link 29', 'Link 34']) {
        await until(() => clear(deep), true, `${name} is not behind the buttons`);
        await deep.keyboard.press('Tab');
      }
      assert.equal(await focus(await open('refuse')), 'Note,0', 'otherwise the first field gets the focus');
      assert.equal(await focus(await open('dialogmenu')), 'More,0', 'or the first button');
    },
    async () => {
      const bar = (p) => p.evaluate(() => { const [d, a] = ['dialog', '.ps-dialog-actions'].map((q) => document.querySelector(q)); return { position: getComputedStyle(a).position, background: getComputedStyle(a).backgroundColor, fade: getComputedStyle(a, '::before').content, over: d.scrollWidth > d.clientWidth || d.scrollHeight > d.clientHeight }; });
      assert.equal((await bar(await open('bare'))).fade, 'none', 'nothing fades out the title of a dialog without text');
      assert.deepEqual(await bar(await open('white')), { position: 'sticky', background: 'rgb(255, 255, 255)', fade: '""', over: false }, 'the actions take the background and the padding of their dialog');
      const form = await open('form');
      for (let i = 1; i < 12; i++) {
        await form.keyboard.press('Tab');
        await until(() => clear(form), true, `Tab ${i} shows the field`);
      }
      for (let i = 1; i < 12; i++) {
        await form.keyboard.press('Shift+Tab');
        await until(() => clear(form), true, `Shift+Tab ${i} shows the field`);
      }
      await resize(form, 320, 200);
      await until(async () => (await bar(form)).position, 'static', 'buttons that fill the window do not stick');
      const edge = await open('edge');
      const [who, hidden] = await edge.evaluate(() => [document.activeElement.textContent, document.querySelector('.ps-dialog input').getBoundingClientRect().bottom > document.querySelector('.ps-dialog-actions').getBoundingClientRect().top]);
      assert.deepEqual([who, hidden], ['Edge', true], 'a field that starts out behind the buttons does not take the focus');
      assert.deepEqual(await (await open('both')).evaluate(() => [document.querySelectorAll('dialog')[1].scrollTop, document.activeElement.textContent]), [0, 'Inner'], 'a long dialog inside another opens at its title');
    },
    async () => {
      const p = await open('resetting');
      await p.getByRole('radio', { name: 'A' }).check();
      await p.getByRole('button', { name: 'Set', exact: true }).click();
      await p.getByRole('button', { name: 'Reset', exact: true }).click();
      await until(() => p.getByRole('radio').evaluateAll((all) => all.map((el) => el.checked).join()), 'false,true', 'a reset button brings back the first value');
    },
    async () => {
      const p = await open('moving');
      await p.getByRole('spinbutton').fill('4');
      const box = await p.getByRole('button', { name: 'Send' }).boundingBox();
      await p.mouse.move(box.x + box.width / 2, box.y + box.height * 0.75);
      await p.mouse.down();
      await p.waitForTimeout(80);
      await p.mouse.up();
      assert.equal(await log(p), 'sent', 'a button does not move away while it is pressed');
    },
    async () => {
      const p = await open('hoverrow');
      await p.getByText('Order 0').hover();
      await p.getByRole('button', { name: 'More 0' }).click();
      const item = await p.getByRole('menuitem', { name: 'Archive' }).boundingBox();
      await p.mouse.move(item.x + 20, item.y + 20, { steps: 12 });
      await p.waitForTimeout(100);
      await p.mouse.down();
      await p.mouse.up();
      assert.equal(await log(p), 'Archive', 'a menu stays when its row only shows its actions on hover');
    },
    ...['sticky', 'moved'].map((name) => async () => {
      const p = await open(name);
      const button = p.getByRole('button', { name: /^More/ }).first();
      await button.click();
      const [list, own] = [await p.getByRole('menu').boundingBox(), await button.locator('..').boundingBox()];
      assert(Math.abs(list.y - own.y - own.height - 5) < 2, `${name}: the menu is ${list.y - own.y - own.height}px from its button`);
      await p.getByRole('menuitem', { name: 'Export' }).click();
      assert.equal(await log(p), 'Export', `${name}: every item can be pressed`);
    }),
    async () => {
      const p = await open('growing');
      await p.getByRole('button', { name: 'More' }).click();
      await p.evaluate(() => window.grow());
      const boxes = async () => [await p.getByRole('menu').boundingBox(), await p.locator('.ps-menu').boundingBox()];
      await until(async () => { const [list, own] = await boxes(); return own.y > 80 && Math.abs(list.y - own.y - own.height - 5) < 2; }, true, 'a menu follows a button that new content pushes down');
      const [list] = await boxes();
      assert(list.y + list.height <= 600, 'and still fits when it gets longer');
    },
    async () => {
      const p = await open('long');
      await p.getByRole('button', { name: 'More' }).click();
      for (let i = 0; i < 20; i++) await p.keyboard.press('ArrowDown');
      const at = () => p.getByRole('menu').evaluate((el) => el.scrollTop);
      const before = await at();
      await p.mouse.move(600, 300);
      await p.mouse.wheel(0, 30);
      await p.waitForTimeout(150);
      assert(before > 100 && Math.abs(await at() - before) < 2, 'a long menu keeps its place when the page scrolls');
      await p.keyboard.press('Escape');
      await p.mouse.wheel(0, 900);
      await p.waitForTimeout(150);
      await p.keyboard.press('Enter');
      await until(() => p.evaluate(() => document.activeElement.textContent), 'Item 0', 'the key opens a menu whose button is scrolled away');
    },
    async () => {
      const p = await open('tipmenu');
      await p.keyboard.press('Tab');
      assert.equal(await p.getByText('More actions').isVisible(), true, 'the button of a menu can have a tooltip');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(100);
      assert.equal(await p.getByText('More actions').isVisible(), false, 'which makes room for the menu');
      await p.keyboard.press('Escape');
    },
    ...['html{zoom:1.25}', 'body{zoom:.8}', '#root{zoom:1.5}'].map((style) => async () => {
      const p = await open('tipmenu');
      await p.addStyleTag({ content: style });
      await p.getByRole('button', { name: 'More' }).hover();
      const gaps = (what) => p.evaluate((q) => { const [a, b] = [document.querySelector('.ps-menu').getBoundingClientRect(), document.querySelector(q).getBoundingClientRect()]; return [Math.round(b.top - a.bottom), Math.round(a.top - b.bottom), b.left >= 0 && b.right <= innerWidth]; }, what);
      const tip = await gaps('[role=tooltip]');
      assert(tip[1] === 8 && tip[2], `${style}: the tooltip is ${tip} from its button`);
      await p.getByRole('button', { name: 'More' }).click();
      const menu = await gaps('[role=menu]');
      assert(menu[0] > 1 && menu[0] < 10 && menu[2], `${style}: the menu is ${menu} from its button`);
    }),
    async () => {
      const p = await open('dialogmenu');
      await p.getByRole('button', { name: 'More' }).click();
      await p.getByRole('menuitem', { name: 'Export' }).click();
      await p.getByRole('button', { name: 'More' }).click();
      await p.keyboard.press('Escape');
      assert.deepEqual([await modals(p), await log(p)], [1, 'Export'], 'a menu may hang out of a dialog, and Escape closes only the menu');
    },
    async () => {
      const p = await open('tips');
      for (const [name, text] of [['Top', 'A name for it'], ['Inside', 'Another name']]) for (const how of ['hover', 'focus']) {
        await p.mouse.move(600, 500);
        await p.evaluate(() => document.activeElement.blur());
        if (how === 'hover') await p.getByRole('button', { name }).hover();
        else for (let i = 0; i < 4 && !(await p.evaluate((n) => document.activeElement.getAttribute('aria-label') === n, name)); i++) await p.keyboard.press('Tab');
        const tip = p.getByRole('tooltip', { name: text }).or(p.getByText(text));
        const whole = await tip.evaluate((el) => { el.style.pointerEvents = 'auto'; const r = el.getBoundingClientRect(); return r.width > 40 && [[r.left + 6, r.top + 6], [r.right - 6, r.bottom - 6]].every(([x, y]) => document.elementFromPoint(x, y) === el); });
        assert(whole, `${name}: the tooltip is cut off on ${how}`);
        await p.keyboard.press('Escape');
        assert.equal(await tip.isVisible(), false, `${name}: Escape hides the tooltip on ${how}`);
      }
    },
    ...(chrome ? [async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 600 }, ...phone });
      const p = await ctx.newPage();
      await p.goto(`file://${join(tmp, 'app.html')}#holds`);
      const cdp = await ctx.newCDPSession(p);
      const finger = async (moves) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 400 }] });
        for (const [dx, dy] of moves) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190 + dx, y: 400 + dy }] });
          await p.waitForTimeout(16);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await p.waitForTimeout(150);
      };
      await finger(Array.from({ length: 12 }, (_, i) => [0, -20 * (i + 1)]));
      assert(await p.evaluate(() => scrollY) > 100, 'a swipe that starts on a hold button scrolls the page');
      assert.equal(await log(p), '', 'and holds nothing');
      await p.evaluate(() => scrollTo(0, 0));
      await finger(Array.from({ length: 65 }, (_, i) => [i % 2 ? 6 : 0, i % 3 ? 6 : 0]));
      assert.equal(await log(p), 'hold', 'a shaky finger still holds');
    }] : []),
    async () => {
      const p = await open('slider');
      const box = await p.locator('output').boundingBox();
      for (const x of engine === 'firefox' ? [0.5] : [0.06, 0.5, 0.94]) await p.mouse.click(box.x + box.width * x, box.y + 20);
      assert.equal(await log(p), '', 'a wide thumb does not jump');
    },
  ];
  const problems = [];
  const run = (screen) => screen().then(() => doing.react.clear()).catch((error) => problems.push(`${chrome ? '' : `${at}: `}${error.message.split('\n')[0]}${error.actual === undefined ? '' : ` (${JSON.stringify(error.actual)})`}`));
  // Other engines give the focus to one window at a time.
  if (chrome) await Promise.all(screens.map(run));
  else for (const screen of screens) {
    await run(screen);
    // Forty open windows would slow the last ones down.
    await Promise.all(opened.splice(0).map((ctx) => ctx.close()));
  }
  await browser.close();
  assert.deepEqual(problems, []);
  return `react: still page, long dialog, loading behind a dialog, refusing to close, toast over two dialogs, menus and tooltips anywhere, vanishing hold, wide thumb${chrome ? ', swipe' : ''}`;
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
/** Runs in the page. A word that does not fit is cut in two without any overflow to notice, so look for it. */
function layout() {
  const broken = [];
  const range = document.createRange();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (!node.parentElement.checkVisibility() || node.parentElement.closest('pre, code, script, style, .ps-sr')) continue;
    for (const word of node.data.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) broken.push(word[0]);
    }
  }
  // The sidebar may be longer than the window. Nothing else on a page should scroll up and down by itself.
  const bars = [...document.querySelectorAll('body *:not(.side, textarea)')]
    .filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight && el.checkVisibility())
    .map((el) => `${el.tagName.toLowerCase()} “${el.textContent.trim().slice(0, 30)}”`);
  // The page clips what sticks out, so it never scrolls sideways. Things can still be cut off at its edge.
  const inside = (el) => { for (let up = el.parentElement; up; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowX)) return true; return false; };
  const cut = [...document.querySelectorAll('a, button, h1, h2, h3, p, li, label, input, pre')]
    .filter((el) => el.checkVisibility() && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1 && !inside(el))
    .map((el) => `${el.tagName.toLowerCase()} “${el.textContent.trim().slice(0, 30)}”`);
  return { scroll: document.documentElement.scrollWidth, broken, bars, cut };
}

async function pages() {
  const browser = await launchWithScrollbars();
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
      doing.pages.add(name);
      p.on('pageerror', (e) => problems.push(`${name}: ${e.message.slice(0, 300)}`));
      p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('downloadable font') && problems.push(`${name}: ${m.text().slice(0, 300)}`));
      await p.goto(`${base}/${job.locale}${job.path}`, { waitUntil: 'networkidle' });
      for (const width of [320, 1440, 1920, job.width]) {
        await resize(p, width, 850);
        const at = `/${job.locale}${job.path} ${width}`;
        const { scroll, broken, bars, cut } = await p.evaluate(layout);
        if (scroll > width) problems.push(`${at}: scrolls sideways to ${scroll}`);
        if (cut.length) problems.push(`${at}: cut off at the edge: ${cut.join(', ')}`);
        if (bars.length) problems.push(`${at}: needless vertical scrollbar on ${bars.join(', ')}`);
        if (broken.length) problems.push(`${at}: broken in the middle of ${broken.join(', ')}`);
      }
      if ((await p.locator('body').innerText()).includes('undefined')) problems.push(`${name}: shows the word undefined`);
      await p.addScriptTag({ path: require.resolve('axe-core') });
      let { violations } = await p.evaluate(() => axe.run());
      // A colour on its way to another is no finding. What is still there a moment later is.
      if (violations.length) {
        await p.waitForTimeout(500);
        ({ violations } = await p.evaluate(() => axe.run()));
      }
      problems.push(...violations.map((v) => `${name}: ${v.id}: ${v.nodes.slice(0, 2).map((n) => n.html.slice(0, 160)).join(' | ')}`));
      if (shots) await p.screenshot({ path: join(shots, `${job.locale}${job.path.replaceAll('/', '-') || '-home'}-${job.width}.png`), fullPage: true });
      await ctx.close();
      doing.pages.delete(name);
    }
  }));
  await browser.close();
  assert.deepEqual([...new Set(problems)], []);
  return `docs: ${paths.length} pages, no errors, axe clean`;
}

/** What a finger does. */
async function touch() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, ...phone });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await p.goto(`${base}/en/react/components/button`, { waitUntil: 'networkidle' });
  const hold = p.getByRole('button', { name: 'Hold to delete' });
  await hold.scrollIntoViewIfNeeded();
  let box = await hold.boundingBox();
  let [x, y] = [box.x + 20, box.y + 3];
  await finger('touchStart', x, y);
  await p.waitForTimeout(200);
  await finger('touchMove', x, y + 200);
  await p.waitForTimeout(1000);
  await finger('touchEnd');
  assert.equal(await p.locator('.ps-toast').count(), 0, 'sliding a finger off must stop a hold');
  // That swipe also scrolled the page.
  box = await hold.boundingBox();
  [x, y] = [box.x + 20, box.y + 3];
  await finger('touchStart', x, y);
  await finger('touchMove', x + 1, y - 2);
  await p.locator('.ps-toast', { hasText: 'Deleted' }).waitFor(); // A slightly shaky hold still counts.
  await finger('touchEnd');

  await p.goto(`${base}/en/react/components/dialog`, { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Open dialog' }).tap();
  await p.getByRole('dialog').waitFor();
  await p.evaluate(() => scrollTo(0, 0));
  const link = await p.locator('.mark').boundingBox();
  await p.touchscreen.tap(link.x + 10, link.y + 10);
  await until(() => p.getByRole('dialog').count(), 0, 'a tap outside closes a dialog');
  await p.waitForTimeout(300);
  assert.match(p.url(), /dialog$/, 'and does not press what is underneath');
  await ctx.close();
  return 'touch: slide off, shaky hold, tap outside a dialog';
}

/** The form in the guide: what is missing is said, and focus goes there. */
async function form() {
  const p = await browser.newPage({ viewport: { width: 390, height: 900 } });
  await p.goto(`${base}/en/react/forms`, { waitUntil: 'networkidle' });
  const send = p.locator('form').getByRole('button', { name: 'Order' });
  const focus = () => p.evaluate(() => [document.activeElement.name, document.activeElement.value].join());
  await send.click();
  assert.equal(await p.locator('form .ps-error').count(), 3);
  assert.equal(await focus(), 'email,');
  await p.keyboard.type('me@example.com');
  await send.click();
  assert.equal(await focus(), 'ship,home', 'focus goes to the first option of a group');
  assert.equal(await p.locator('form .ps-error').count(), 2);
  await p.keyboard.press('ArrowRight');
  await p.getByRole('checkbox', { name: 'I agree to the terms' }).check();
  await send.click();
  await p.locator('.ps-toast', { hasText: 'Ordered' }).waitFor();
  assert.equal(await p.locator('form .ps-error').count(), 0);
  await p.close();
  return 'form: messages, focus, sending';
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
  // Held until it is done, as people do.
  await hold.hover();
  await p.mouse.down();
  await p.locator('.ps-toast', { hasText: 'Deleted' }).waitFor();
  await p.mouse.up();
  const btn = p.getByRole('button', { name: 'Preview' });
  await btn.scrollIntoViewIfNeeded();
  await p.mouse.move(0, 0);
  await p.waitForTimeout(200);
  const before = (await btn.boundingBox()).y;
  await btn.hover();
  await p.mouse.down();
  await until(async () => Math.round((await btn.boundingBox()).y - before), 4, 'a pressed cap travels its full height');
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
  await Promise.all([p.waitForURL(/\/ko\//), p.getByRole('link', { name: '한국어' }).click()]);
  await p.waitForSelector('.page');
  assert.equal(await ground(), 'rgb(25, 26, 28)', 'changing language keeps the blend');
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
const parts = [...(chrome ? [parity] : []), axes, states, react, ...(server ? [behaviour, form, ...(chrome ? [touch] : []), pages] : [])];
const results = [];
// Outside Chromium a click now and then lands in the window of another part, which ends whatever is held there. So one at a time.
for (const group of chrome ? [parts] : parts.map((part) => [part])) results.push(...await Promise.allSettled(group.map(limited)));
for (const r of results) console.log(r.status === 'fulfilled' ? `ok   ${chrome ? '' : `${engine}: `}${r.value}` : `FAIL ${r.reason.message}`);
server?.kill();
// A browser that is stuck would not close either.
process.exit(results.some((r) => r.status === 'rejected') ? 1 : 0);
