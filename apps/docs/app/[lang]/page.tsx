import type { Metadata } from 'next';
import Link from 'next/link';
import { BlendPanel } from '../../components/blend';
import { Code } from '../../components/code';
import { RuleSamples } from '../../components/samples';
import { Screens } from '../../components/screens';
import { groups, pages } from '../../content';
import { say, type ComponentDoc, type Lang } from '../../content/types';

export const metadata: Metadata = { alternates: { languages: { ko: '/ko', en: '/en' } } };

export default async function Home({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params;
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  return (
    <>
      <section className="head">
        <div><h1>{t('프레소', 'Presso')}</h1><p>{t('누를 수 있는 건 솟아 있고, 누르면 들어갑니다. 순수 CSS, Tailwind, React에서 똑같이 눌리는 디자인시스템이에요.', 'If you can press it, it is raised, and it goes down when you do. One design system for plain CSS, Tailwind and React.')}</p></div>
        <BlendPanel lang={lang} />
      </section>
      <section className="sec"><h2>{t('규칙 네 가지', 'Four rules')}</h2><RuleSamples lang={lang} /></section>
      <section className="sec"><h2>{t('쓰는 방식에 맞게 골라 담기', 'Take only what you need')}</h2>
        <div className="way">
          <div><h3>React</h3><Code lang={lang} code="npm i @presso-ui/react @presso-ui/css" /><p>{t('React 18부터, Next.js에서도 바로 써요.', 'React 18 and up, Next.js included.')}</p></div>
          <div><h3>Tailwind CSS</h3><Code lang={lang} code="npm i @presso-ui/tailwind" /><p>{t('v4용이에요. cap과 well을 다른 유틸리티와 섞어 쓰세요.', 'For v4. Mix cap and well with any other utility.')}</p></div>
          <div><h3>CSS</h3><Code lang={lang} code="npm i @presso-ui/css" /><p>{t('빌드 없이 파일 하나로 써요.', 'One file, no build step.')}</p></div>
          <div><h3>AI</h3><Code lang={lang} code="npx skills add kwn00/presso-ui" /><p>{t('Claude Code, Cursor, Codex가 프레소를 제대로 써요.', 'Teaches Claude Code, Cursor and Codex to use Presso well.')}</p></div>
        </div>
        <p className="more"><Link className="ps-btn ps-solid" href={`/${lang}/start`}>{t('시작하기', 'Get started')}</Link></p>
      </section>
      <section className="sec"><h2>{t('보통 화면에 얹으면', 'On everyday screens')}</h2><p>{t('화면 속 이름과 금액은 예시예요.', 'Names and amounts are made up.')}</p><Screens lang={lang} /></section>
      <section className="sec"><h2>{t('부품', 'Components')}</h2>
        <div className="index">{(Object.keys(groups) as ComponentDoc['group'][]).map((g) => (
          <div key={g}><h3>{say(groups[g], lang)}</h3><ul>{pages.filter((p) => p.component?.group === g).map((p) => <li key={p.path}><Link href={`/${lang}/${p.path}`}>{say(p.name, lang)}</Link></li>)}</ul></div>
        ))}</div>
      </section>
    </>
  );
}
