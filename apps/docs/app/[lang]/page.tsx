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
        <div><h1>{t('프레소', 'Presso')}</h1><p>{t('누를 수 있는 건 솟아 있고, 누르면 들어갑니다. 손이 먼저 아는 React 디자인시스템이에요.', 'If you can press it, it is raised, and it goes down when you do. A design system for React that your hands understand first.')}</p></div>
        <BlendPanel lang={lang} />
      </section>
      <section className="sec"><h2>{t('규칙 네 가지', 'Four rules')}</h2><RuleSamples lang={lang} /></section>
      <section className="sec"><h2>{t('React에 설치하기', 'Add it to React')}</h2>
        <p>{t('컴포넌트는 똑같아요. 스타일만 프로젝트에 맞게 고르세요.', 'The components are the same either way. Pick the styles that suit your project.')}</p>
        <div className="way">
          <div><h3>React + CSS</h3><Code lang={lang} code="npm i @presso-ui/react @presso-ui/css" /><p><Link className="ps-link" href={`/${lang}/react/install`}>{t('설치 방법', 'How to install')}</Link></p></div>
          <div><h3>React + Tailwind CSS</h3><Code lang={lang} code="npm i @presso-ui/react @presso-ui/tailwind" /><p><Link className="ps-link" href={`/${lang}/react/tailwind`}>{t('Tailwind CSS 설정', 'Set up Tailwind CSS')}</Link></p></div>
        </div>
      </section>
      <section className="sec"><h2>{t('AI와 함께 만들기', 'Build it with AI')}</h2>
        <p>{t('Claude Code, Cursor, Codex가 프레소의 규칙과 최신 문서를 읽고 만들어요.', 'Claude Code, Cursor and Codex read the rules and the latest docs before they build.')}</p>
        <div className="ai"><Code lang={lang} code="npx skills add kwn00/presso-ui" /></div>
      </section>
      <section className="sec"><h2>{t('보통 화면에 얹으면', 'On everyday screens')}</h2><p>{t('화면 속 이름과 금액은 예시예요.', 'Names and amounts are made up.')}</p><Screens lang={lang} /></section>
      <section className="sec"><h2>{t('부품', 'Components')}</h2>
        <div className="index">{(Object.keys(groups) as ComponentDoc['group'][]).map((g) => (
          <div key={g}><h3>{say(groups[g], lang)}</h3><ul>{pages.filter((p) => p.component?.view === 'guide' && p.component.doc.group === g).map((p) => <li key={p.path}><Link href={`/${lang}/${p.path}`}>{say(p.name, lang)}</Link></li>)}</ul></div>
        ))}</div>
      </section>
    </>
  );
}
