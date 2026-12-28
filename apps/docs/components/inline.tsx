import Link from 'next/link';
import { Fragment } from 'react';

/** `code` and [links](/here) inside a sentence. */
export function Inline({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <Link key={i} className="ps-link" href={link[2]!} prefetch={false}>{link[1]}</Link>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}
