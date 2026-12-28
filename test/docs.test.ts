// Every sample in the docs has to compile, and every page has to hold together.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { components, guides, indexText, pages, pageText, propRows } from '../apps/docs/content';
import { moved } from '../apps/docs/content/moved';
import { langs, pick } from '../apps/docs/content/types';

const root = resolve(import.meta.dirname, '..');
const samples = components.flatMap((c) => c.examples.map((example) => ({ at: `${c.id}/${example.id}`, example })));

describe('samples', () => {
  it('compile', () => {
    const free = ['saving', 'save', 'remove', 'toggle', 'bold', 'rename', 'duplicate', 'archive', 'open', 'close', 'leave', 'milks', 'pick', 'setDate', 'undo'];
    const names = Object.keys(require('@presso-ui/react')).filter((name) => /^[A-Z]/.test(name));
    const dir = join(root, 'node_modules/.cache/presso');
    mkdirSync(dir, { recursive: true });
    const files = samples.map(({ at, example }) => {
      const code = pick(example.react, 'en');
      const file = join(dir, `${at.replace('/', '-')}.tsx`);
      const body = code.startsWith('import') ? code : `import { ${names.join(', ')} } from '@presso-ui/react';\nexport default () => <>${code}</>;`;
      writeFileSync(file, `${free.map((n) => `declare const ${n}: any;`).join('')}\n${body}`);
      return file;
    });
    for (const [i, block] of guides.flatMap((g) => g.blocks).entries()) if ('code' in block && block.code.startsWith("'use client'")) {
      files.push(join(dir, `guide-${i}.tsx`));
      writeFileSync(files.at(-1)!, pick(block.code, 'en'));
    }
    const program = ts.createProgram(files, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX, strict: true, noEmit: true, skipLibCheck: true, types: [] });
    const problems = ts.getPreEmitDiagnostics(program).map((d) => `${d.file?.fileName.split('/').pop()}: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`);
    expect(problems).toEqual([]);
  }, 60_000);
});

describe('pages', () => {
  it.each(langs)('have text for models in %s', (lang) => {
    const index = indexText(lang);
    expect(index).not.toContain('프레소');
    for (const page of pages) {
      expect(index).toContain(`/${lang}/${page.path}.md`);
      const text = pageText(page, lang);
      expect(text).not.toMatch(/[«»]|undefined|\[object/);
      if (lang === 'en') expect(text).not.toMatch(/[가-힣]/);
      expect(text, 'the name is written in English in both languages').not.toContain('프레소');
    }
  });
  it('link only to pages that exist', () => {
    const known = new Set([...pages.map((p) => p.path), 'llms.txt', 'ko/llms.txt', 'llms-full.txt']);
    for (const lang of langs) for (const page of pages) for (const [, to] of pageText(page, lang).matchAll(/\]\(http:\/\/localhost:3000\/([^)#]*)\)/g)) {
      expect(known, `${page.path} links to ${to}`).toContain(to!.replace(new RegExp(`^${lang}/(.*)\\.md$`), '$1'));
    }
    for (const to of Object.values(moved)) expect(known).toContain(to);
  });
  it('keep code out of the guides', () => {
    for (const page of pages.filter((p) => p.component?.view === 'guide')) for (const lang of langs) expect(pageText(page, lang)).not.toMatch(/```|`/);
  });
  it('mark samples that need a browser with use client, or Next.js refuses them', () => {
    const samples = guides.flatMap((g) => g.blocks.flatMap((b) => ('code' in b ? [b.code] : [])));
    // Whole files only. A fragment has no imports of its own.
    const files = samples.filter((code) => /^import /m.test(code) && /\bon[A-Z]\w*=\{|\buse[A-Z]\w*\(/.test(code));
    expect(files.length).toBeGreaterThan(1);
    for (const code of files) expect(code, code.slice(0, 80)).toMatch(/^'use client'/);
  });
  it('list props that come from a shared interface, and defaults', () => {
    for (const name of ['ChoiceProps', 'ChipsProps', 'InputProps', 'SelectProps', 'SliderProps', 'StepperProps']) expect(propRows(name, 'en').map((row) => row.name), name).toEqual(expect.arrayContaining(['label', 'help', 'error']));
    expect(propRows('StepperProps', 'en').find((row) => row.name === 'max')?.default).toBe('99');
    expect(propRows('ToastOptions', 'en').find((row) => row.name === 'duration')?.default).toBe('4000');
  });
  it('describe every prop in both languages', () => {
    for (const { props } of components) for (const name of props) for (const lang of langs) expect(propRows(name, lang).every((row) => row.doc)).toBe(true);
  });
});
