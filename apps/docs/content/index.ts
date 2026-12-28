import props from '../generated/props.json';
import { components } from './components';
import { guides } from './guides';
import { propWords } from './props';
import { themes, contrast, type ThemeColors } from '@presso-ui/tokens';
import { pick, say, type Block, type ComponentDoc, type Guide, type Lang, type Words } from './types';

export { components, guides };
export const repo = 'https://github.com/kwn00/presso-ui';
export const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export const groups: Record<ComponentDoc['group'], Words> = {
  press: ['누르는 것', 'Press'], fill: ['담는 것', 'Fill'], open: ['여는 것', 'Open'], read: ['읽는 것', 'Read'],
};

/**
 * Foundation and Components hold on every platform. React and HTML say how to do it there.
 * A new platform, such as Lynx, gets a section of its own next to them.
 */
export type SectionId = 'foundation' | 'components' | 'react' | 'html' | 'ai';
export interface Page {
  path: string;
  section: SectionId;
  group: Words;
  name: Words;
  about: Words;
  guide?: Guide;
  /** `guide` says when to use it. `react` has the code and props. */
  component?: { doc: ComponentDoc; view: 'guide' | 'react' };
}

const guidePages = (section: Guide['section'], id?: (id: string) => boolean): Page[] =>
  guides.filter((g) => g.section === section && (!id || id(g.id))).map((guide) => ({ path: guide.id, section, group: guide.group, name: guide.name, about: guide.about, guide }));
const isChanges = (id: string) => id === 'react/changes';
const byGroup = (Object.keys(groups) as ComponentDoc['group'][]).flatMap((g) => components.filter((c) => c.group === g));

export const pages: Page[] = [
  ...guidePages('foundation'),
  ...byGroup.map((doc): Page => ({ path: `components/${doc.id}`, section: 'components', group: groups[doc.group], name: doc.name, about: doc.about, component: { doc, view: 'guide' } })),
  ...guidePages('react', (id) => !isChanges(id)),
  ...byGroup.map((doc): Page => ({ path: `react/components/${doc.id}`, section: 'react', group: ['부품', 'Components'], name: doc.name, about: doc.about, component: { doc, view: 'react' } })),
  ...guidePages('react', isChanges),
  ...guidePages('html'),
  ...guidePages('ai'),
];
export const findPage = (slug: string[]) => pages.find((page) => page.path === slug.join('/'));

export const sections: { id: SectionId; name: Words; first: string }[] = ([
  ['foundation', ['기초', 'Foundation']], ['components', ['부품', 'Components']], ['react', ['React', 'React']], ['html', ['HTML', 'HTML']], ['ai', ['AI', 'AI']],
] as [SectionId, Words][]).map(([id, name]) => ({ id, name, first: pages.find((p) => p.section === id)!.path }));

export interface PropRow { name: string; type: string; required: boolean; default?: string; doc: string }
export function propRows(name: string, lang: Lang): PropRow[] {
  const rows = (props as Record<string, PropRow[]>)[name];
  if (!rows) throw new Error(`No interface called ${name} in @presso-ui/react`);
  return rows.map((row) => {
    const words = propWords[`${name}.${row.name}`] ?? propWords[row.name];
    if (!words) throw new Error(`${name}.${row.name} has no description in content/props.ts`);
    return { ...row, doc: say(words, lang) };
  });
}

/** What to import for a React sample. */
export const importsFor = (code: string) => [...new Set([...code.matchAll(/<([A-Z]\w+)/g)].map((m) => m[1]!))].filter((name) => name !== 'Link').sort();

/* ---------- Plain text, for models ---------- */

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head: string[], rows: string[][]) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');
const fence = (code: string, lang: string) => `\`\`\`${lang}\n${code}\n\`\`\``;
const guess = (code: string) => (/^npm |^npx /.test(code) ? 'sh' : /^(@import|@layer|:root|\.)/.test(code) ? 'css' : /^<(html|script|link)/.test(code) && !/=\{/.test(code) ? 'html' : 'tsx');
/** Links in the content are written from the language root: `[theming](react/theming)`. */
const absolute = (text: string, lang: Lang) => text.replace(/\]\((?!https?:)([^)]+)\)/g, (_, to: string) => `](${site}${to.startsWith('/') ? to : `/${lang}/${to}.md`})`);

function markupText(lang: Lang) {
  return byGroup.map((doc) => [`### ${say(doc.name, lang)}`, ...doc.examples.flatMap((e) => [e.title && doc.examples.length > 1 ? say(e.title, lang) : '', fence(pick(e.html, lang), /^import/.test(e.html) ? 'js' : 'html')])].filter(Boolean).join('\n\n')).join('\n\n');
}

function propsText(name: string, lang: Lang) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  return table([t('이름', 'Name'), t('타입', 'Type'), t('기본값', 'Default'), t('설명', 'Description')],
    propRows(name, lang).map((r) => [`\`${r.name}\`${r.required ? t(' (필수)', ' (required)') : ''}`, `\`${r.type}\``, r.default ? `\`${r.default}\`` : '', r.doc]));
}

/** Each surface and the text that goes on it. */
export const surfaces: { on: keyof ThemeColors; text: keyof ThemeColors; name: Words }[] = [
  { on: 'ground', text: 'ink', name: ['바탕', 'Ground'] }, { on: 'cap', text: 'capInk', name: ['솟음', 'Cap'] }, { on: 'low', text: 'ink', name: ['낮음', 'Low'] },
  { on: 'well', text: 'ink', name: ['파임', 'Well'] }, { on: 'solid', text: 'solidInk', name: ['고정', 'Solid'] }, { on: 'accent', text: 'accentInk', name: ['강조', 'Accent'] },
];
const colorsText = (lang: Lang) => table([lang === 'ko' ? '테마' : 'Theme', ...surfaces.map((s) => `\`${s.on}\``)],
  Object.entries(themes).map(([id, theme]) => [`\`${id}\``, ...surfaces.map((s) => `${theme[s.on]}, ${contrast(theme[s.on], theme[s.text]).toFixed(1)}:1`)]));

function blockText(block: Block, lang: Lang): string {
  if ('h' in block) return `## ${say(block.h, lang)}`;
  if ('p' in block) return absolute(say(block.p, lang), lang);
  if ('code' in block) return fence(pick(block.code, lang), guess(block.code));
  if ('list' in block) return block.list.map((item) => `- ${absolute(say(item, lang), lang)}`).join('\n');
  if ('table' in block) return table(block.table.head.map((h) => say(h, lang)), block.table.rows.map((row) => row.map((c) => absolute(say(c, lang), lang))));
  if ('markup' in block) return markupText(lang);
  if ('props' in block) return `### ${block.props}\n\n${propsText(block.props, lang)}`;
  if (block.widget === 'colors') return colorsText(lang);
  return '';
}

export function pageText(page: Page, lang: Lang): string {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const list = (items: Words[]) => items.map((item) => `- ${say(item, lang)}`).join('\n');
  const parts = [`# ${say(page.name, lang)}`, say(page.about, lang)];
  if (page.guide) parts.push(...page.guide.blocks.map((b) => blockText(b, lang)));
  if (page.component) {
    const { doc, view } = page.component;
    if (view === 'guide') {
      parts.push(`## ${t('이럴 때 쓰세요', 'Do')}`, list(doc.use), `## ${t('이러지 마세요', 'Don’t')}`, list(doc.avoid), `## ${t('접근성', 'Accessibility')}`, list(doc.access),
        `## ${t('만드는 방법', 'How to build it')}`, `- [React](${site}/${lang}/react/components/${doc.id}.md)\n- [HTML](${site}/${lang}/html.md)`);
    } else {
      parts.push(t(`언제 쓰는지는 [가이드](${site}/${lang}/components/${doc.id}.md)에 있어요.`, `For when to use it, see the [guide](${site}/${lang}/components/${doc.id}.md).`));
      const names = [...new Set(doc.examples.flatMap((e) => importsFor(e.react)))];
      if (names.length) parts.push(fence(`import { ${names.join(', ')} } from '@presso-ui/react'`, 'tsx'));
      for (const e of doc.examples) {
        if (e.title) parts.push(`## ${say(e.title, lang)}`);
        if (e.text) parts.push(say(e.text, lang));
        parts.push(fence(pick(e.react, lang), 'tsx'));
      }
      if (doc.react) parts.push(`## ${t('알아 두기', 'Good to know')}`, list(doc.react));
      for (const name of doc.props) parts.push(`## ${name}`, propsText(name, lang));
    }
  }
  return `${parts.filter(Boolean).join('\n\n')}\n`;
}

export function indexText(lang: Lang): string {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const about: Record<SectionId, string> = {
    foundation: t('플랫폼과 상관없는 규칙.', 'Rules that hold on every platform.'),
    components: t('부품마다 언제 쓰고 언제 쓰지 않는지. 코드는 없어요.', 'When to use each component and when not to. No code here.'),
    react: t('설치, 스타일링, 부품의 코드와 속성.', 'Installation, styling, and the code and props of each component.'),
    html: t('React를 쓰지 않는 곳에서 쓰는 마크업.', 'Markup for places without React.'),
    ai: t('스킬과 AI용 문서.', 'The skill, and docs for models.'),
  };
  return `# ${t('프레소', 'Presso')}

> ${t('React용 디자인시스템. 스타일은 CSS나 Tailwind CSS로 입힌다. 누를 수 있는 건 솟고, 값을 담는 건 파이고, 읽는 건 평평하다. 되돌릴 수 없는 일은 꾹 눌러야 한다.', 'A design system for React, styled with plain CSS or Tailwind CSS. What can be pressed is raised, what holds a value is sunken, what is read is flat, and what cannot be undone has to be held.')}

${t('설치', 'Install')}: \`npm i @presso-ui/react @presso-ui/css\`. ${t('Tailwind CSS를 쓰면', 'With Tailwind CSS')}: \`npm i @presso-ui/react @presso-ui/tailwind\`. ${t('저장소', 'Source')}: ${repo}

${sections.map(({ id, name }) => `## ${say(name, lang)}\n\n${about[id]}\n\n${pages.filter((p) => p.section === id).map((p) => `- [${say(p.name, lang)}](${site}/${lang}/${p.path}.md): ${say(p.about, lang)}`).join('\n')}`).join('\n\n')}

## ${t('다른 언어', 'Other languages')}

- [${t('English', '한국어')}](${site}/${lang === 'ko' ? 'en' : 'ko'}/llms.txt)
`;
}
