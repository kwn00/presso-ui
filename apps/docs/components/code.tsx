import { codeToTokensBase, type ThemeRegistration } from 'shiki';
import { guess } from '../content';
import type { Lang } from '../content/types';
import { CopyButton } from './copy';

/** Each colour here only stands for a class in docs.css, which draws it from the tokens of the theme. */
const classes = { '#000001': 's', '#000002': 'd', '#000003': 't' } as Record<string, string>;
const theme: ThemeRegistration = {
  name: 'presso', type: 'dark', fg: '#000000', bg: '#ffffff',
  settings: [
    { settings: { foreground: '#000000' } },
    { scope: ['comment', 'punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: '#000002' } },
    { scope: ['string', 'punctuation.definition.string', 'constant.numeric', 'constant.language'], settings: { foreground: '#000001' } },
    { scope: ['punctuation.definition.comment'], settings: { foreground: '#000002' } },
    // Words that only look like operators or strings: `new`, and the arguments of a command.
    { scope: ['keyword.operator.new', 'keyword.operator.expression', 'string.unquoted'], settings: { foreground: '#000000' } },
    { scope: ['entity.name.tag', 'support.class.component', 'entity.name.function.shell', 'entity.name.command'], settings: { foreground: '#000003' } },
  ],
};

/** Coloured while the page is built. No script for it reaches the reader. */
async function paint(code: string) {
  const lines = await codeToTokensBase(code, { lang: guess(code), theme });
  return lines.map((line, i) => {
    // Neighbours of one kind share an element.
    const runs: { kind?: string; text: string }[] = [];
    for (const { content, color } of line) {
      const kind = classes[color ?? ''];
      const last = runs.at(-1);
      if (last && (last.kind === kind || !content.trim())) last.text += content;
      else runs.push({ kind, text: content });
    }
    return <span key={i}>{runs.map(({ kind, text }, j) => (kind ? <i key={j} className={kind}>{text}</i> : text))}{i < lines.length - 1 && '\n'}</span>;
  });
}

export async function Code({ code, lang }: { code: string; lang: Lang }) {
  return (
    <div className={code.includes('\n') ? 'code' : 'code one'}>
      <pre tabIndex={0} role="group" aria-label={lang === 'ko' ? '코드' : 'Code'}><code>{await paint(code)}</code></pre>
      <CopyButton code={code} lang={lang} />
    </div>
  );
}
