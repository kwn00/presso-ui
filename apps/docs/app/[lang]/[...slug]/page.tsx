import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Code } from '../../../components/code';
import { Demo } from '../../../components/demo';
import { Inline } from '../../../components/inline';
import { Widget } from '../../../components/widgets';
import { components, findPage, importsFor, pages, propRows, repo } from '../../../content';
import { langs, pick, say, type Block, type ComponentDoc, type Lang } from '../../../content/types';

type Params = { params: Promise<{ lang: Lang; slug: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => langs.flatMap((lang) => pages.map((page) => ({ lang, slug: page.path.split('/') })));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = findPage(slug);
  if (!page) return {};
  const title = `${say(page.name, lang)} | ${lang === 'ko' ? '프레소' : 'Presso'}`;
  return {
    openGraph: { title, description: say(page.about, lang), siteName: 'Presso', type: 'article', images: ['/og.png'] },
    title: page.component?.view === 'react' ? `${say(page.name, lang)} (React)` : say(page.name, lang), description: say(page.about, lang),
    alternates: { canonical: `/${lang}/${page.path}`, languages: { ko: `/ko/${page.path}`, en: `/en/${page.path}` }, types: { 'text/markdown': `/${lang}/${page.path}.md` } },
  };
}

function GuideBlock({ block, lang }: { block: Block; lang: Lang }) {
  if ('h' in block) return <h2>{say(block.h, lang)}</h2>;
  if ('p' in block) return <p><Inline lang={lang} text={say(block.p, lang)} /></p>;
  if ('code' in block) return <Code lang={lang} code={pick(block.code, lang)} />;
  if ('list' in block) return <ul className="list">{block.list.map((item, i) => <li key={i}><Inline lang={lang} text={say(item, lang)} /></li>)}</ul>;
  if ('widget' in block) return <Widget name={block.widget} lang={lang} />;
  if ('props' in block) return <PropTable name={block.props} lang={lang} />;
  if ('markup' in block) return (
    <>{components.map((doc) => (
      <section key={doc.id} id={doc.id}>
        <h3>{say(doc.name, lang)} <Link className="ps-link" href={`/${lang}/components/${doc.id}`}>{lang === 'ko' ? '가이드' : 'Guide'}<span className="ps-sr">: {say(doc.name, lang)}</span></Link></h3>
        {doc.examples.map((example) => <Code key={example.id} lang={lang} code={pick(example.html, lang)} />)}
      </section>
    ))}</>
  );
  return (
    <div className="scroll" tabIndex={0} role="group" aria-label={lang === 'ko' ? '표' : 'Table'}><table className="ps-table">
      <thead><tr>{block.table.head.map((head, i) => <th key={i}>{say(head, lang)}</th>)}</tr></thead>
      <tbody>{block.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}><Inline lang={lang} text={say(cell, lang)} /></td>)}</tr>)}</tbody>
    </table></div>
  );
}

function PropTable({ name, lang }: { name: string; lang: Lang }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  return (
    <div className="scroll" tabIndex={0} role="group" aria-label={name}><table className="ps-table props">
      <thead><tr><th>{t('이름', 'Name')}</th><th>{t('설명', 'Description')}</th><th>{t('기본값', 'Default')}</th></tr></thead>
      <tbody>{propRows(name, lang).map((row) => (
        <tr key={row.name}><td><code>{row.name}</code>{row.required && <small>{t('필수', 'required')}</small>}</td><td><Inline lang={lang} text={row.doc} /><code className="type">{row.type}</code></td><td>{row.default && <code>{row.default}</code>}</td></tr>
      ))}</tbody>
    </table></div>
  );
}

function Platforms({ doc, view, lang }: { doc: ComponentDoc; view: 'guide' | 'react'; lang: Lang }) {
  return (
    <nav className="platforms ps-row" aria-label={lang === 'ko' ? '이 부품의 문서' : 'About this component'}>
      <Link className="ps-btn" href={`/${lang}/components/${doc.id}`} aria-current={view === 'guide' ? 'page' : undefined}>{lang === 'ko' ? '가이드' : 'Guide'}</Link>
      <Link className="ps-btn" href={`/${lang}/react/components/${doc.id}`} aria-current={view === 'react' ? 'page' : undefined}>React</Link>
      <Link className="ps-btn" href={`/${lang}/html#${doc.id}`}>HTML</Link>
    </nav>
  );
}

/** When to use it. True on every platform, so there is no code. */
function ComponentGuide({ doc, lang }: { doc: ComponentDoc; lang: Lang }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const items = (list: ComponentDoc['use'], kind = '') => <ul className={`list ${kind}`}>{list.map((item, i) => <li key={i}><Inline lang={lang} text={say(item, lang)} /></li>)}</ul>;
  return (
    <>
      {doc.examples.map((example) => (
        <section className="ex" key={example.id}>
          {example.title && doc.examples.length > 1 && <h2>{say(example.title, lang)}</h2>}
          <div className="demo"><Demo id={example.id} lang={lang} /></div>
        </section>
      ))}
      <div className="dos">
        <section><h2>{t('이럴 때 쓰세요', 'Do')}</h2>{items(doc.use, 'yes')}</section>
        <section><h2>{t('이러지 마세요', 'Don’t')}</h2>{items(doc.avoid, 'no')}</section>
      </div>
      <h2>{t('접근성', 'Accessibility')}</h2>
      {items(doc.access)}
    </>
  );
}

/** How to write it in React. */
function ReactComponent({ doc, lang }: { doc: ComponentDoc; lang: Lang }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const names = [...new Set(doc.examples.flatMap((e) => importsFor(e.react)))];
  return (
    <>
      {names.length > 0 && <Code lang={lang} code={`import { ${names.join(', ')} } from '@presso-ui/react'`} />}
      {doc.examples.map((example) => (
        <section className="ex" key={example.id}>
          {example.title && <h2>{say(example.title, lang)}</h2>}
          {example.text && <p><Inline lang={lang} text={say(example.text, lang)} /></p>}
          <div className="demo"><Demo id={example.id} lang={lang} /></div>
          <Code lang={lang} code={pick(example.react, lang)} />
        </section>
      ))}
      {doc.react && <><h2>{t('알아 두기', 'Good to know')}</h2><ul className="list">{doc.react.map((item, i) => <li key={i}><Inline lang={lang} text={say(item, lang)} /></li>)}</ul></>}
      {doc.props.map((name) => (
        <section key={name}><h2 className="mono">{name}</h2>
          <PropTable name={name} lang={lang} />
        </section>
      ))}
    </>
  );
}

export default async function Page({ params }: Params) {
  const { lang, slug } = await params;
  const page = findPage(slug);
  if (!page) notFound();
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const near = pages.filter((p) => p.section === page.section);
  const at = near.indexOf(page);
  const [before, after] = [near[at - 1], near[at + 1]];
  const component = page.component;
  return (
    <article>
      <h1>{say(page.name, lang)}</h1>
      <p className="about"><Inline lang={lang} text={say(page.about, lang)} /></p>
      {page.guide?.blocks.map((block, i) => <GuideBlock key={i} block={block} lang={lang} />)}
      {component && <Platforms {...component} lang={lang} />}
      {component?.view === 'guide' && <ComponentGuide doc={component.doc} lang={lang} />}
      {component?.view === 'react' && <ReactComponent doc={component.doc} lang={lang} />}
      <p className="md"><a className="ps-link" href={`/${lang}/${page.path}.md`}>{t('AI가 읽는 글로 보기', 'Read as plain text')}</a> <a className="ps-link" href={`${repo}/issues/new?title=${encodeURIComponent(say(page.name, 'en'))}`}>{t('틀린 곳 알려 주기', 'Report a mistake')}</a></p>
      <nav className="turn" aria-label={t('앞뒤 문서', 'Previous and next')}>
        {before && <Link className="ps-btn" href={`/${lang}/${before.path}`}><span>{say(before.name, lang)}</span> <small className="ps-hint">{t('이전', 'Back')}</small></Link>}
        {after && <Link className="ps-btn ps-solid" href={`/${lang}/${after.path}`}><span>{say(after.name, lang)}</span> <small className="ps-hint">{t('다음', 'Next')}</small></Link>}
      </nav>
    </article>
  );
}
