import props from '../generated/props.json';
import { components } from './components';
import { guides } from './guides';
import { propWords } from './props';
import { pick, say, type Block, type ComponentDoc, type Flavor, type Guide, type Lang, type Words } from './types';

export { components, guides };
export const repo = 'https://github.com/kwn00/presso-ui';
export const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export const groups: Record<ComponentDoc['group'], Words> = {
  press: ['누르는 것', 'Press'], fill: ['담는 것', 'Fill'], open: ['여는 것', 'Open'], read: ['읽는 것', 'Read'],
};
export const sections: Record<Guide['section'], Words> = { start: ['시작', 'Start'], foundation: ['기초', 'Foundation'], more: ['더 보기', 'More'] };
export const flavors: Record<Flavor, string> = { react: 'React', css: 'CSS', tailwind: 'Tailwind' };

export type Page = { path: string; name: Words; about: Words; guide?: Guide; component?: ComponentDoc };
export const pages: Page[] = [
  ...guides.filter((g) => g.section !== 'more').map((guide) => ({ path: guide.id, name: guide.name, about: guide.about, guide })),
  ...components.map((component) => ({ path: `components/${component.id}`, name: component.name, about: component.about, component })),
  ...guides.filter((g) => g.section === 'more').map((guide) => ({ path: guide.id, name: guide.name, about: guide.about, guide })),
];
export const findPage = (slug: string[]) => pages.find((page) => page.path === slug.join('/'));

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

/* ---------- Plain text, for models ---------- */

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head: string[], rows: string[][]) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');
const fence = (code: string, lang: string) => `\`\`\`${lang}\n${code}\n\`\`\``;
const guess = (code: string) => (/^npm |^npx /.test(code) ? 'sh' : /^@import|^@layer/.test(code) ? 'css' : /^<(html|button|link)/.test(code) && !/[={]{2}|=\{/.test(code) ? 'html' : 'tsx');

function blockText(block: Block, lang: Lang): string {
  if ('h' in block) return `## ${say(block.h, lang)}`;
  if ('p' in block) return say(block.p, lang);
  if ('code' in block) return fence(pick(block.code, lang), guess(block.code));
  if ('list' in block) return block.list.map((item) => `- ${say(item, lang)}`).join('\n');
  if ('table' in block) return table(block.table.head.map((h) => say(h, lang)), block.table.rows.map((row) => row.map((c) => say(c, lang))));
  return '';
}

export function pageText(page: Page, lang: Lang): string {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const parts = [`# ${say(page.name, lang)}`, say(page.about, lang)];
  if (page.guide) parts.push(...page.guide.blocks.map((b) => blockText(b, lang)));
  const c = page.component;
  if (c) {
    for (const example of c.examples) {
      if (example.title) parts.push(`## ${say(example.title, lang)}`);
      if (example.text) parts.push(say(example.text, lang));
      parts.push('React', fence(pick(example.react, lang), 'tsx'), example.tailwind ? 'CSS' : 'CSS, Tailwind CSS', fence(pick(example.css, lang), /^import/.test(example.css) ? 'js' : 'html'));
      if (example.tailwind) parts.push('Tailwind CSS', fence(pick(example.tailwind, lang), 'html'));
    }
    const list = (items: Words[]) => items.map((item) => `- ${say(item, lang)}`).join('\n');
    parts.push(`## ${t('이럴 때 쓰세요', 'Do')}`, list(c.use), `## ${t('이러지 마세요', 'Don’t')}`, list(c.avoid), `## ${t('접근성', 'Accessibility')}`, list(c.access));
    for (const name of c.props) {
      parts.push(`## ${name}`, table([t('이름', 'Name'), t('타입', 'Type'), t('기본값', 'Default'), t('설명', 'Description')],
        propRows(name, lang).map((r) => [`\`${r.name}\`${r.required ? t(' (필수)', ' (required)') : ''}`, `\`${r.type}\``, r.default ? `\`${r.default}\`` : '', r.doc])));
    }
  }
  return `${parts.filter(Boolean).join('\n\n')}\n`;
}

export function indexText(lang: Lang): string {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const line = (page: Page) => `- [${say(page.name, lang)}](${site}/${lang}/${page.path}.md): ${say(page.about, lang)}`;
  const inGroup = (group: ComponentDoc['group']) => pages.filter((p) => p.component?.group === group).map(line).join('\n');
  return `# ${t('프레소', 'Presso')}

> ${t('순수 CSS, Tailwind CSS, React에서 똑같이 쓰는 디자인시스템. 누를 수 있는 건 솟고, 값을 담는 건 파이고, 읽는 건 평평하다. 되돌릴 수 없는 일은 꾹 눌러야 한다.', 'One design system for plain CSS, Tailwind CSS and React. What can be pressed is raised, what holds a value is sunken, what is read is flat, and what cannot be undone has to be held.')}

${t('패키지', 'Packages')}: \`@presso-ui/react\`, \`@presso-ui/css\`, \`@presso-ui/tailwind\`, \`@presso-ui/core\`, \`@presso-ui/tokens\`. ${t('저장소', 'Source')}: ${repo}

## ${t('안내', 'Guides')}

${pages.filter((p) => p.guide).map(line).join('\n')}

${(Object.keys(groups) as ComponentDoc['group'][]).map((g) => `## ${t('부품', 'Components')}: ${say(groups[g], lang)}\n\n${inGroup(g)}`).join('\n\n')}

## ${t('다른 언어', 'Other languages')}

- [${t('English', '한국어')}](${site}/${lang === 'ko' ? 'en' : 'ko'}/llms.txt)
`;
}
