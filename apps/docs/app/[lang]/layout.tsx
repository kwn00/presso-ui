import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { blendScript } from '@presso-ui/core';
import { densities, heights, presses, themes } from '@presso-ui/tokens';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '@presso-ui/css';
import '../docs.css';
import { Shell, type NavSection } from '../../components/shell';
import { pages, repo, sections, site } from '../../content';
import { langs, say, type Lang } from '../../content/types';

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const ko = (await params).lang === 'ko';
  const title = ko ? '프레소 Presso: 누르고 싶은 화면을 위한 디자인시스템' : 'Presso: UI worth pressing';
  const description = ko ? 'React용 디자인시스템이에요. 스타일은 CSS와 Tailwind CSS 중에서 골라요.' : 'A tactile design system for React, styled with plain CSS or Tailwind CSS.';
  return {
    metadataBase: new URL(site), title: { default: title, template: ko ? '%s | 프레소' : '%s | Presso' }, description,
    openGraph: { title, description, siteName: 'Presso', locale: ko ? 'ko_KR' : 'en_US', type: 'website', images: ['/og.png'] },
    twitter: { card: 'summary_large_image' },
  };
}

// A shared link such as /ko#roast-click-low-compact wins over the remembered blend, but does not replace it.
const known = JSON.stringify([['theme', ['auto', ...Object.keys(themes)]], ['press', Object.keys(presses)], ['height', Object.keys(heights)], ['density', Object.keys(densities)]]);
const sharedScript = `(function(a){var h=location.hash.slice(1).split('-');if(h.length===4&&a.every(function(x,i){return x[1].indexOf(h[i])>-1}))a.forEach(function(x,i){document.documentElement.setAttribute('data-ps-'+x[0],h[i])})})(${known})`;

export default async function Layout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: param } = await params;
  if (!langs.includes(param as Lang)) notFound();
  const lang = param as Lang;
  const nav: NavSection[] = sections.map(({ id, name, first }) => {
    const groups: NavSection['groups'] = [];
    for (const page of pages.filter((p) => p.section === id)) {
      const group = say(page.group, lang);
      const last = groups.at(-1)?.name === group ? groups.at(-1)! : groups[groups.push({ name: group, items: [] }) - 1]!;
      last.items.push({ path: page.path, name: say(page.name, lang) });
    }
    return { id, name: say(name, lang), first, groups };
  });
  return (
    <html lang={lang} data-ps-theme="auto" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `${blendScript};${sharedScript}` }} />
        <Shell lang={lang} nav={nav} repo={repo}>{children}</Shell>
      </body>
    </html>
  );
}
