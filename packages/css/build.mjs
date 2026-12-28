// Builds dist/presso.css, and dist/source.json: the same parts, unminified,
// which @presso-ui/tailwind reads so that the two packages cannot drift apart.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { transform } from 'lightningcss';
import { themes, presses, heights, densities, themeToVars } from '@presso-ui/tokens';

const read = (name) => readFileSync(new URL(`./src/${name}`, import.meta.url), 'utf8');
const decl = (vars) => Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
const px = (table) => Object.fromEntries(Object.entries(table).map(([key, row]) => [key, Object.fromEntries(Object.entries(row).map(([k, v]) => [`--ps-${k}`, `${v}px`]))]));

const pressVars = Object.fromEntries(Object.entries(presses).map(([name, p]) => [name, {
  '--ps-speed': `${p.settle / 1000}s`, '--ps-ease': p.ease, '--ps-press-motion': `ps-${name}`, '--ps-press-time': `${p.ms / 1000}s`,
}]));
const pressFrames = Object.entries(presses).map(([name, p]) =>
  `@keyframes ps-${name}{${p.path.map(([time, depth]) => `${time * 100}%{transform:translateY(calc(var(--_h) * ${depth}))}`).join('')}}`).join('\n');
const font = '"Pretendard Variable",Pretendard,system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
const themeVars = Object.fromEntries(Object.entries(themes).map(([k, t]) => [k, themeToVars(t)]));
// The default has no specificity. A plain :root ties with [data-ps-*] on <html>, and would beat any value written before it.
const axis = (name, table, fallback) => [
  `:where(:root){${decl(table[fallback])}}`,
  ...Object.entries(table).map(([key, vars]) => `[data-ps-${name}="${key}"]{${decl(vars)}}`),
].join('\n');

const tokens = [
  `:root{--ps-font:${font}}`,
  axis('theme', themeVars, 'steel'),
  `[data-ps-theme="auto"]{${decl(themeVars.steel)}}`,
  `@media (prefers-color-scheme:dark){[data-ps-theme="auto"]{${decl(themeVars.roast)}}}`,
  axis('press', pressVars, 'bump'),
  axis('height', px(heights), 'mid'),
  axis('density', px(densities), 'regular'),
  // A finger needs 44px, whatever the density.
  '@media (pointer:coarse){[data-ps-density="compact"]{--ps-u:46px}}',
  '@media (prefers-reduced-motion:reduce){:root,[data-ps-press]{--ps-speed:0.01ms;--ps-press-time:0.01ms}}',
].join('\n');

const blocks = [...read('primitives.css').matchAll(/^@block ([\w-]+) \{\n([\s\S]*?)^\}/gm)].map(([, name, body]) => ({ name, body }));
if (blocks.length !== 5) throw new Error(`Expected 5 primitives, found ${blocks.length}`);
// Plain CSS names. A button is always a cap and an input is always a well, so they need one class.
const names = {
  cap: '.ps-cap,.ps-btn,.ps-option,.ps-chip,.ps-day', 'cap-accent': '.ps-accent', 'cap-solid': '.ps-solid', 'cap-low': '.ps-low',
  well: '.ps-well,.ps-input',
};
const classes = blocks.map((b) => `${names[b.name]}{\n${b.body}}`).join('\n');
const reduce = '@media (prefers-reduced-motion:reduce){.ps-toast,.ps-sheet,.ps-skeleton{animation:none}.ps-spin{animation-duration:2.4s}}';
const components = `${classes}\n${read('components.css')}\n${reduce}`;
const motion = `${pressFrames}\n${read('motion.css')}`;

mkdirSync(new URL('./dist/', import.meta.url), { recursive: true });
const out = (file, text) => writeFileSync(new URL(`./dist/${file}`, import.meta.url), text);
const minify = (css) => transform({
  filename: 'presso.css', minify: true, code: Buffer.from(css),
  targets: { chrome: 111 << 16, safari: (16 << 16) | (4 << 8), firefox: 128 << 16 },
}).code.toString();
const banner = '/*! Presso | MIT */\n';
const all = banner + minify(`@layer presso{\n${tokens}\n${components}\n}\n${motion}`);
out('presso.css', all);
out('base.css', banner + minify(`@layer presso{\n${tokens}\n}`));
// TypeScript 6 and later check side-effect imports too, so the stylesheets need types.
out('css.d.ts', 'export {};\n');
out('source.json', JSON.stringify({ tokens, components, motion, blocks, colors: Object.keys(themeVars.steel).filter((k) => k.startsWith('--ps-')) }));
console.log(`@presso-ui/css ${(all.length / 1024).toFixed(1)} kB`);
