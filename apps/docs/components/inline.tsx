import Link from 'next/link';
import { Fragment } from 'react';
import type { Lang } from '../content/types';

/** `code` and links inside a sentence. Links are written from the language root: [theming](react/theming). */
export function Inline({ text, lang }: { text: string; lang: Lang }) {
  return text.split(/(`[^`]+`|\*\*.+?\*\*|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}><Inline text={part.slice(2, -2)} lang={lang} /></strong>;
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return <Fragment key={i}>{part}</Fragment>;
    const to = link[2]!;
    // Text files are not pages, so they need a plain link.
    return to.startsWith('/') ? <a key={i} className="ps-link" href={to}>{link[1]}</a> : <Link key={i} className="ps-link" href={`/${lang}/${to}`}>{link[1]}</Link>;
  });
}
