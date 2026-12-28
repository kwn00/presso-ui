'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, type MouseEvent, type ReactNode } from 'react';
import { IconDown, Presso } from '@presso-ui/react';
import type { Lang } from '../content/types';
import { useSound } from './store';

export interface NavSection { id: string; name: string; first: string; groups: { name: string; items: { path: string; name: string }[] }[] }

/** Changing language loads a new document, whose script restores the blend. A shared one travels in the hash. */
const keepBlend = (event: MouseEvent<HTMLAnchorElement>) => { event.currentTarget.hash = location.hash; };

export function Shell({ lang, nav, repo, children }: { lang: Lang; nav: NavSection[]; repo: string; children: ReactNode }) {
  const t = (ko: string, en: string) => (lang === 'ko' ? ko : en);
  const [sound] = useSound();
  const pathname = usePathname();
  const here = pathname.replace(/^\/(ko|en)\/?/, '');
  const section = nav.find((s) => s.id === here.split('/')[0]);
  const drawer = useRef<HTMLDetailsElement>(null);
  const links = (close?: boolean) => section?.groups.map((group) => (
    <div key={group.name}>
      <b>{group.name}</b>
      <ul>{group.items.map((item) => (
        <li key={item.path}><Link href={`/${lang}/${item.path}`} aria-current={here === item.path ? 'page' : undefined} onClick={close ? () => { if (drawer.current) drawer.current.open = false; } : undefined}>{item.name}</Link></li>
      ))}</ul>
    </div>
  ));
  return (
    <Presso locale={lang} sound={sound} className={`page ${lang}`}>
      <a className="skip ps-btn ps-solid" href="#main">{t('본문으로 가기', 'Skip to content')}</a>
      <header className="top w">
        <Link className="mark" href={`/${lang}`}>{t('프레소', 'Presso')}</Link>
        <nav aria-label={t('주요 메뉴', 'Main')}>
          {nav.map((s) => <Link key={s.id} href={`/${lang}/${s.first}`} lang="en" aria-current={s === section ? 'true' : undefined}>{s.name}</Link>)}
          <a href={repo}>GitHub</a>
        </nav>
        <div className="lang" role="group" aria-label="Language / 언어">
          <a className="ps-btn ps-low" href={`/ko${here && `/${here}`}`} hrefLang="ko" lang="ko" aria-current={lang === 'ko' ? 'page' : undefined} onClick={keepBlend}>한국어</a>
          <a className="ps-btn ps-low" href={`/en${here && `/${here}`}`} hrefLang="en" lang="en" aria-current={lang === 'en' ? 'page' : undefined} onClick={keepBlend}>English</a>
        </div>
      </header>
      {section ? (
        <div className="docs w">
          <nav className="side" aria-label={section.name}>{links()}</nav>
          <details className="drawer ps-accordion" ref={drawer}><summary className="ps-btn ps-block"><span>{t(`${section.name} 문서`, `${section.name} pages`)}</span><IconDown /></summary><nav aria-label={t(`${section.name} 문서`, `${section.name} pages`)}>{links(true)}</nav></details>
          <main id="main">{children}</main>
        </div>
      ) : <main id="main" className="w">{children}</main>}
      <footer className="w foot"><p>{t('MIT 라이선스예요. 마음껏 쓰세요.', 'MIT licensed. Use it as you like.')}</p><p><a className="ps-link" href={repo}>GitHub</a> <a className="ps-link" href="https://www.npmjs.com/org/presso-ui">npm</a> <a className="ps-link" href={`/${lang}/llms.txt`}>llms.txt</a></p></footer>
    </Presso>
  );
}
